"""Catálogo de indicadores macroeconômicos.

Fonte da verdade para popular a tabela `indicators` (seed). Todos os
indicadores vêm do Sistema Gerenciador de Séries Temporais (SGS) do
Banco Central do Brasil — Dados Abertos.

Observação importante: aqui ficam apenas os METADADOS (código, nome,
unidade, etc.). Os valores das séries NÃO são fixados no código — eles
são coletados em tempo real da API pública do BCB pelo pipeline de ETL.
"""

FONTE = "Banco Central do Brasil — Sistema Gerenciador de Séries Temporais (SGS)"


def _url(sgs_code: int) -> str:
    """URL pública (JSON) da série no SGS do Banco Central."""
    return (
        f"https://api.bcb.gov.br/dados/serie/bcdata.sgs.{sgs_code}/dados?formato=json"
    )


# Cada item vira uma linha da tabela `indicators`.
# `code`  = identificador amigável usado nas URLs da API (slug)
# `sgs`   = código numérico da série no SGS do Banco Central
CATALOGO = [
    {
        "code": "ipca",
        "sgs": 433,
        "name": "IPCA — Inflação (variação mensal)",
        "unit": "% ao mês",
        "frequency": "mensal",
        "description": (
            "Índice Nacional de Preços ao Consumidor Amplo (IPCA), variação "
            "percentual mensal. É o índice oficial de inflação do Brasil, "
            "apurado pelo IBGE e disponibilizado pelo BCB no SGS."
        ),
    },
    {
        "code": "ipca-12m",
        "sgs": 13522,
        "name": "IPCA — Inflação acumulada em 12 meses",
        "unit": "% em 12 meses",
        "frequency": "mensal",
        "description": (
            "IPCA acumulado nos últimos 12 meses. Mede a inflação corrente "
            "em base anual e é a referência acompanhada pela meta de inflação."
        ),
    },
    {
        "code": "selic",
        "sgs": 432,
        "name": "Taxa Selic — Meta definida pelo Copom",
        "unit": "% ao ano",
        "frequency": "diária",
        "description": (
            "Meta para a taxa básica de juros (Selic) definida pelo Comitê de "
            "Política Monetária (Copom), em percentual ao ano. É a principal "
            "taxa de juros de referência da economia brasileira."
        ),
    },
    {
        "code": "cdi",
        "sgs": 4391,
        "name": "CDI — Certificado de Depósito Interbancário (acumulado no mês)",
        "unit": "% no mês",
        "frequency": "mensal",
        "description": (
            "Taxa do CDI acumulada no mês. O CDI acompanha de perto a Selic e "
            "é a principal referência de rentabilidade da renda fixa no Brasil."
        ),
    },
    {
        "code": "cambio-usd",
        "sgs": 1,
        "name": "Câmbio — Dólar americano (venda)",
        "unit": "R$ / US$",
        "frequency": "diária",
        "description": (
            "Taxa de câmbio livre do dólar dos EUA para venda (R$ por US$), "
            "cotação diária. Reflete o preço da moeda norte-americana em reais."
        ),
    },
    {
        "code": "ibc-br",
        "sgs": 24363,
        "name": "IBC-Br — Atividade econômica (com ajuste sazonal)",
        "unit": "índice (2002=100)",
        "frequency": "mensal",
        "description": (
            "Índice de Atividade Econômica do Banco Central (IBC-Br) com ajuste "
            "sazonal. É considerado uma prévia mensal do comportamento do PIB."
        ),
    },
    {
        "code": "desemprego",
        "sgs": 24369,
        "name": "Taxa de desemprego — Desocupação (PNAD Contínua)",
        "unit": "% da força de trabalho",
        "frequency": "mensal",
        "description": (
            "Taxa de desocupação medida pela PNAD Contínua (IBGE) e "
            "disponibilizada no SGS do BCB. Percentual da força de trabalho "
            "que está desempregada e procurando emprego."
        ),
    },
    {
        "code": "igpm",
        "sgs": 189,
        "name": "IGP-M — Índice Geral de Preços do Mercado (variação mensal)",
        "unit": "% ao mês",
        "frequency": "mensal",
        "description": (
            "Índice Geral de Preços do Mercado (IGP-M), calculado pela FGV. "
            "Muito usado no reajuste de aluguéis e contratos. Variação mensal."
        ),
    },
]


def catalogo_seed() -> list[dict]:
    """Retorna o catálogo já no formato das colunas da tabela `indicators`."""
    itens = []
    for item in CATALOGO:
        itens.append(
            {
                "code": item["code"],
                "sgs_code": item["sgs"],
                "name": item["name"],
                "description": item["description"],
                "source": FONTE,
                "source_url": _url(item["sgs"]),
                "unit": item["unit"],
                "frequency": item["frequency"],
            }
        )
    return itens
