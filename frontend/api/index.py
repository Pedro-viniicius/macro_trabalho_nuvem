"""API serverless (Vercel) do painel Macro-Finanças BCB.

Esta é a variante para a Vercel: em vez de ler de um PostgreSQL populado por um
ETL (como na versão Docker/AWS), busca as séries AO VIVO da API pública SGS do
Banco Central, com cache em memória. Mantém EXATAMENTE o mesmo contrato de
endpoints e formato JSON que o frontend já consome, então nenhuma mudança no
frontend é necessária.

Rotas: /health, /api/indicadores, /api/indicadores/{codigo},
/api/indicadores/{codigo}/series, /api/indicadores/{codigo}/resumo,
/api/etl/executar (compatibilidade) e /docs (Swagger).
"""

from __future__ import annotations

import datetime as dt
import time
from decimal import Decimal, InvalidOperation

import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

BCB_API_BASE = "https://api.bcb.gov.br/dados/serie"
ETL_START = dt.date(2000, 1, 1)
JANELA_ANOS = 9
CACHE_TTL_SEGUNDOS = 6 * 60 * 60  # 6 horas

# Catálogo (metadados) — igual ao da versão Docker/AWS.
CATALOGO = [
    {"code": "ipca", "sgs": 433, "name": "IPCA — Inflação (variação mensal)",
     "unit": "% ao mês", "frequency": "mensal",
     "description": "Índice Nacional de Preços ao Consumidor Amplo (IPCA), variação percentual mensal. Índice oficial de inflação do Brasil (IBGE), disponibilizado pelo BCB no SGS."},
    {"code": "ipca-12m", "sgs": 13522, "name": "IPCA — Inflação acumulada em 12 meses",
     "unit": "% em 12 meses", "frequency": "mensal",
     "description": "IPCA acumulado nos últimos 12 meses. Mede a inflação corrente em base anual, referência da meta de inflação."},
    {"code": "selic", "sgs": 432, "name": "Taxa Selic — Meta definida pelo Copom",
     "unit": "% ao ano", "frequency": "diária",
     "description": "Meta para a taxa básica de juros (Selic) definida pelo Copom, em % ao ano. Principal taxa de juros de referência da economia."},
    {"code": "cdi", "sgs": 4391, "name": "CDI — Certificado de Depósito Interbancário (acumulado no mês)",
     "unit": "% no mês", "frequency": "mensal",
     "description": "Taxa do CDI acumulada no mês. Acompanha de perto a Selic e é a principal referência da renda fixa."},
    {"code": "cambio-usd", "sgs": 1, "name": "Câmbio — Dólar americano (venda)",
     "unit": "R$ / US$", "frequency": "diária",
     "description": "Taxa de câmbio livre do dólar dos EUA para venda (R$ por US$), cotação diária."},
    {"code": "ibc-br", "sgs": 24363, "name": "IBC-Br — Atividade econômica (com ajuste sazonal)",
     "unit": "índice (2002=100)", "frequency": "mensal",
     "description": "Índice de Atividade Econômica do Banco Central (IBC-Br) com ajuste sazonal. Considerado uma prévia mensal do PIB."},
    {"code": "desemprego", "sgs": 24369, "name": "Taxa de desemprego — Desocupação (PNAD Contínua)",
     "unit": "% da força de trabalho", "frequency": "mensal",
     "description": "Taxa de desocupação medida pela PNAD Contínua (IBGE), disponibilizada no SGS do BCB."},
    {"code": "igpm", "sgs": 189, "name": "IGP-M — Índice Geral de Preços do Mercado (variação mensal)",
     "unit": "% ao mês", "frequency": "mensal",
     "description": "Índice Geral de Preços do Mercado (IGP-M), calculado pela FGV. Muito usado em reajuste de aluguéis e contratos."},
]

FONTE = "Banco Central do Brasil — Sistema Gerenciador de Séries Temporais (SGS)"

_por_code = {item["code"]: item for item in CATALOGO}
_por_sgs = {str(item["sgs"]): item for item in CATALOGO}
_cache: dict[int, tuple[float, list[dict]]] = {}


def _buscar_indicador(codigo: str):
    return _por_code.get(codigo) or _por_sgs.get(codigo)


def _meta(item: dict) -> dict:
    return {
        "codigo": item["code"],
        "codigo_sgs": item["sgs"],
        "nome": item["name"],
        "descricao": item["description"],
        "fonte": FONTE,
        "fonte_url": f"{BCB_API_BASE}/bcdata.sgs.{item['sgs']}/dados?formato=json",
        "unidade": item["unit"],
        "frequencia": item["frequency"],
    }


def _janelas(inicio: dt.date, fim: dt.date, anos: int = JANELA_ANOS):
    janelas = []
    ini = inicio
    while ini <= fim:
        try:
            prox = ini.replace(year=ini.year + anos)
        except ValueError:
            prox = ini.replace(year=ini.year + anos, day=28)
        janelas.append((ini, min(prox - dt.timedelta(days=1), fim)))
        ini = min(prox - dt.timedelta(days=1), fim) + dt.timedelta(days=1)
    return janelas


def _requisitar(url: str, tentativas: int = 2) -> list:
    """GET na API do BCB com retry curto. 404 = janela sem dados (lista vazia).

    Timeout curto (20s) e poucas tentativas para não estourar o tempo da função
    serverless em coletas de séries diárias longas.
    """
    ultima = None
    for i in range(1, tentativas + 1):
        try:
            resp = httpx.get(url, timeout=20, headers={"Accept": "application/json"})
            if resp.status_code == 404:
                return []
            resp.raise_for_status()
            dados = resp.json()
            if not isinstance(dados, list):
                raise ValueError("resposta inesperada da API do BCB")
            return dados
        except Exception as exc:  # noqa: BLE001
            ultima = exc
            if i < tentativas:
                time.sleep(2)
    raise RuntimeError(str(ultima))


def _acumular(dados: list, acc: dict[str, float]) -> None:
    for item in dados:
        bruto = (item.get("valor") or "").strip()
        if not bruto:
            continue
        try:
            valor = float(Decimal(bruto))
            data = dt.datetime.strptime(item["data"], "%d/%m/%Y").date()
        except (KeyError, ValueError, InvalidOperation):
            continue
        acc[data.isoformat()] = valor


def _coletar(item: dict) -> list[dict]:
    """Coleta a série completa. Mensais: 1 requisição (confiável). Diárias: janelas de 9 anos."""
    sgs = item["sgs"]
    fim = dt.date.today()
    acc: dict[str, float] = {}
    if item.get("frequency") == "diária":
        for di, df in _janelas(ETL_START, fim):
            url = (f"{BCB_API_BASE}/bcdata.sgs.{sgs}/dados?formato=json"
                   f"&dataInicial={di.strftime('%d/%m/%Y')}&dataFinal={df.strftime('%d/%m/%Y')}")
            try:
                _acumular(_requisitar(url), acc)
            except Exception:  # noqa: BLE001
                continue
    else:
        url = (f"{BCB_API_BASE}/bcdata.sgs.{sgs}/dados?formato=json"
               f"&dataInicial={ETL_START.strftime('%d/%m/%Y')}&dataFinal={fim.strftime('%d/%m/%Y')}")
        try:
            _acumular(_requisitar(url), acc)
        except Exception:  # noqa: BLE001
            pass
    return [{"data": d, "valor": v} for d, v in sorted(acc.items())]


def _serie_completa(item: dict) -> list[dict]:
    agora = time.time()
    sgs = item["sgs"]
    cacheado = _cache.get(sgs)
    if cacheado and (agora - cacheado[0]) < CACHE_TTL_SEGUNDOS:
        return cacheado[1]
    serie = _coletar(item)
    if serie:  # só cacheia se veio dado (evita fixar falha momentânea)
        _cache[sgs] = (agora, serie)
    return serie


app = FastAPI(
    title="API de Indicadores Macroeconômicos do Banco Central",
    version="1.0.0-vercel",
    description=(
        "Versão serverless (Vercel) — os dados são obtidos ao vivo da API pública "
        "SGS do Banco Central do Brasil, com cache. Mesmo contrato da versão Docker/AWS."
    ),
)
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"]
)


@app.get("/health", tags=["Saúde"])
def health():
    return {"status": "ok", "banco": "serverless (dados ao vivo do BCB)", "versao": "1.0.0-vercel"}


@app.get("/api/indicadores", tags=["Indicadores"])
def listar():
    return [_meta(i) for i in sorted(CATALOGO, key=lambda x: x["name"])]


@app.get("/api/indicadores/{codigo}", tags=["Indicadores"])
def obter(codigo: str):
    item = _buscar_indicador(codigo)
    if not item:
        raise HTTPException(404, f"Indicador '{codigo}' não encontrado no catálogo.")
    return _meta(item)


@app.get("/api/indicadores/{codigo}/series", tags=["Indicadores"])
def series(codigo: str, inicio: dt.date | None = Query(None), fim: dt.date | None = Query(None)):
    item = _buscar_indicador(codigo)
    if not item:
        raise HTTPException(404, f"Indicador '{codigo}' não encontrado no catálogo.")
    completa = _serie_completa(item)
    ini = inicio.isoformat() if inicio else None
    f = fim.isoformat() if fim else None
    serie = [p for p in completa if (not ini or p["data"] >= ini) and (not f or p["data"] <= f)]
    return {
        "codigo": item["code"],
        "nome": item["name"],
        "unidade": item["unit"],
        "frequencia": item["frequency"],
        "total_pontos": len(serie),
        "inicio": serie[0]["data"] if serie else None,
        "fim": serie[-1]["data"] if serie else None,
        "serie": serie,
    }


@app.get("/api/indicadores/{codigo}/resumo", tags=["Indicadores"])
def resumo(codigo: str):
    item = _buscar_indicador(codigo)
    if not item:
        raise HTTPException(404, f"Indicador '{codigo}' não encontrado no catálogo.")
    serie = _serie_completa(item)
    base = {
        "codigo": item["code"], "nome": item["name"], "unidade": item["unit"],
        "frequencia": item["frequency"], "ultimo_valor": None, "ultima_data": None,
        "valor_anterior": None, "variacao_absoluta": None, "variacao_percentual": None,
        "minimo": None, "maximo": None, "media": None, "total_pontos": 0,
    }
    if not serie:
        return base
    valores = [p["valor"] for p in serie]
    ultimo = serie[-1]
    anterior = serie[-2] if len(serie) > 1 else None
    var_abs = (ultimo["valor"] - anterior["valor"]) if anterior else None
    var_pct = (var_abs / anterior["valor"] * 100) if (anterior and anterior["valor"] != 0) else None
    base.update({
        "ultimo_valor": ultimo["valor"], "ultima_data": ultimo["data"],
        "valor_anterior": anterior["valor"] if anterior else None,
        "variacao_absoluta": var_abs, "variacao_percentual": var_pct,
        "minimo": min(valores), "maximo": max(valores),
        "media": sum(valores) / len(valores), "total_pontos": len(serie),
    })
    return base


@app.post("/api/etl/executar", tags=["ETL"])
def executar_etl(codigo: str | None = Query(None)):
    # Compatibilidade: na versão serverless os dados são ao vivo, não há ETL de carga.
    return {
        "id": 0, "status": "sucesso", "iniciado_em": dt.datetime.now().isoformat(),
        "finalizado_em": dt.datetime.now().isoformat(),
        "mensagem": "Versão serverless: os dados são obtidos ao vivo do Banco Central; não há ETL de carga.",
        "registros_processados": 0,
    }
