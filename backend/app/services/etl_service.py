"""Pipeline de ETL.

Extrai (Extract) as séries da API pública SGS do Banco Central, transforma
(Transform) datas e valores para o formato do banco e carrega (Load) as
observações na tabela `indicator_values`, registrando a execução em `etl_runs`.

Reutilizado tanto pelo serviço `etl` (container) quanto pelo endpoint
`POST /api/etl/executar`.
"""

from __future__ import annotations

import datetime as dt
import logging
import time
from decimal import Decimal, InvalidOperation

import httpx
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.orm import Session

from ..config import settings
from ..models import EtlRun, Indicator, IndicatorValue
from .indicador_service import buscar_indicador

logger = logging.getLogger("etl")

# Séries diárias do SGS são limitadas a ~10 anos por requisição.
# Coletamos em janelas de 9 anos para respeitar esse limite com folga.
JANELA_ANOS = 9
# Tamanho do lote de gravação (evita estourar limite de parâmetros do Postgres)
LOTE_GRAVACAO = 1000


def _janelas(inicio: dt.date, fim: dt.date, anos: int = JANELA_ANOS):
    """Divide o intervalo [inicio, fim] em janelas não sobrepostas de N anos."""
    janelas = []
    ini = inicio
    while ini <= fim:
        try:
            proximo_inicio = ini.replace(year=ini.year + anos)
        except ValueError:  # 29/02 em ano não bissexto
            proximo_inicio = ini.replace(year=ini.year + anos, day=28)
        fim_janela = min(proximo_inicio - dt.timedelta(days=1), fim)
        janelas.append((ini, fim_janela))
        ini = fim_janela + dt.timedelta(days=1)
    return janelas


def _parse_data(texto: str) -> dt.date:
    """Converte data do BCB (dd/mm/aaaa) para objeto date."""
    return dt.datetime.strptime(texto, "%d/%m/%Y").date()


def _parse_valor(texto: str | None) -> Decimal | None:
    """Converte o valor textual do BCB para Decimal; retorna None se vazio/inválido."""
    if texto is None:
        return None
    texto = texto.strip()
    if texto == "":
        return None
    try:
        return Decimal(texto)
    except InvalidOperation:
        return None


def _requisitar(url: str) -> list:
    """Faz a requisição HTTP à API do BCB com tentativas e backoff exponencial."""
    ultima_excecao: Exception | None = None
    for tentativa in range(1, settings.etl_max_retries + 1):
        try:
            resposta = httpx.get(
                url, timeout=settings.etl_timeout, headers={"Accept": "application/json"}
            )
            # 404 = não há dados nesta janela (ex.: período anterior ao início da série).
            # Não é erro: retornamos lista vazia para esta janela e seguimos.
            if resposta.status_code == 404:
                return []
            resposta.raise_for_status()
            dados = resposta.json()
            if not isinstance(dados, list):
                raise ValueError("Resposta inesperada da API do BCB (esperava lista JSON)")
            return dados
        except Exception as exc:  # noqa: BLE001 - queremos capturar erros de rede e parsing
            ultima_excecao = exc
            logger.warning(
                "Falha na coleta (tentativa %s/%s): %s",
                tentativa,
                settings.etl_max_retries,
                exc,
            )
            if tentativa < settings.etl_max_retries:
                time.sleep(min(2**tentativa, 8))
    raise RuntimeError(f"Não foi possível coletar dados da fonte: {ultima_excecao}")


def coletar_serie(sgs_code: int, inicio: dt.date, fim: dt.date) -> list[tuple[dt.date, Decimal]]:
    """Coleta a série completa de um indicador no SGS, em janelas de datas.

    Retorna a lista de pontos (data, valor) ordenada por data, sem duplicatas.
    """
    pontos: dict[dt.date, Decimal] = {}
    falhas: list[str] = []
    for data_inicial, data_final in _janelas(inicio, fim):
        url = (
            f"{settings.bcb_api_base}/bcdata.sgs.{sgs_code}/dados?formato=json"
            f"&dataInicial={data_inicial.strftime('%d/%m/%Y')}"
            f"&dataFinal={data_final.strftime('%d/%m/%Y')}"
        )
        try:
            dados = _requisitar(url)
        except Exception as exc:  # noqa: BLE001
            # Tolera falha em uma janela isolada; só falha o indicador se nada for coletado.
            falhas.append(f"{data_inicial.year}-{data_final.year}: {exc}")
            continue
        for item in dados:
            valor = _parse_valor(item.get("valor"))
            if valor is None:
                continue
            try:
                data = _parse_data(item["data"])
            except (KeyError, ValueError):
                continue
            pontos[data] = valor
    if not pontos and falhas:
        raise RuntimeError("; ".join(falhas))
    return sorted(pontos.items())


def _gravar_valores(
    db: Session, indicador: Indicator, pontos: list[tuple[dt.date, Decimal]]
) -> int:
    """Insere/atualiza (upsert) as observações do indicador em lotes. Idempotente."""
    if not pontos:
        return 0
    total = 0
    for i in range(0, len(pontos), LOTE_GRAVACAO):
        lote = pontos[i : i + LOTE_GRAVACAO]
        linhas = [
            {"indicator_id": indicador.id, "date": data, "value": valor}
            for data, valor in lote
        ]
        stmt = pg_insert(IndicatorValue).values(linhas)
        stmt = stmt.on_conflict_do_update(
            index_elements=["indicator_id", "date"],
            set_={"value": stmt.excluded.value},
        )
        db.execute(stmt)
        total += len(linhas)
    db.commit()
    return total


def executar_etl(db: Session, codigo: str | None = None) -> EtlRun:
    """Executa o ETL para todos os indicadores (ou apenas um, se `codigo` informado).

    Registra o resultado na tabela `etl_runs` e retorna o registro criado.
    """
    run = EtlRun(status="executando", message="Coleta iniciada.", records_processed=0)
    db.add(run)
    db.commit()
    db.refresh(run)

    inicio = _parse_data(settings.etl_start_date)
    fim = dt.date.today()

    if codigo:
        indicador = buscar_indicador(db, codigo)
        indicadores = [indicador] if indicador else []
        if not indicadores:
            run.status = "erro"
            run.finished_at = dt.datetime.now(dt.timezone.utc)
            run.message = f"Indicador '{codigo}' não encontrado no catálogo."
            db.commit()
            db.refresh(run)
            return run
    else:
        indicadores = list(db.execute(select(Indicator)).scalars().all())

    total_registros = 0
    ok = 0
    erros: list[str] = []

    for indicador in indicadores:
        logger.info("Coletando %s (SGS %s)...", indicador.code, indicador.sgs_code)
        try:
            pontos = coletar_serie(indicador.sgs_code, inicio, fim)
            gravados = _gravar_valores(db, indicador, pontos)
            total_registros += gravados
            ok += 1
            logger.info("  -> %s registros gravados para %s", gravados, indicador.code)
        except Exception as exc:  # noqa: BLE001
            db.rollback()
            mensagem = f"{indicador.code}: {exc}"
            erros.append(mensagem)
            logger.error("Erro ao coletar %s: %s", indicador.code, exc)

    if ok == 0:
        run.status = "erro"
    elif erros:
        run.status = "parcial"
    else:
        run.status = "sucesso"

    resumo = f"{ok}/{len(indicadores)} indicadores coletados; {total_registros} registros."
    if erros:
        resumo += " Erros: " + " | ".join(erros)
    run.message = resumo
    run.records_processed = total_registros
    run.finished_at = dt.datetime.now(dt.timezone.utc)
    db.commit()
    db.refresh(run)
    logger.info("ETL finalizado: %s", resumo)
    return run
