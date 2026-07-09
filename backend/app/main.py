"""Aplicação FastAPI: configura a API REST, a documentação Swagger/OpenAPI,
o CORS, o health check e o preparo do banco no startup.
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from sqlalchemy import text
from sqlalchemy.orm import Session

from .config import settings
from .database import get_db
from .db_init import preparar_banco
from .routers import etl, indicadores
from .schemas import HealthOut

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
logger = logging.getLogger("api")

DESCRICAO = """
API REST que coleta, armazena e expõe **indicadores macroeconômicos do Brasil**
a partir dos **Dados Abertos do Banco Central (SGS)**.

**Fonte dos dados:** Sistema Gerenciador de Séries Temporais (SGS) do Banco
Central do Brasil — <https://api.bcb.gov.br>.

**Principais recursos**
- Catálogo de indicadores (IPCA, Selic, CDI, câmbio, IBC-Br, desemprego, IGP-M).
- Série histórica com filtro por período.
- Resumo com último valor, variação e estatísticas.
- Execução do pipeline de ETL sob demanda.

Projeto acadêmico — disciplina *Fundamentos de Computação em Nuvem*.
"""

TAGS_METADATA = [
    {"name": "Saúde", "description": "Verificação de disponibilidade da API e do banco."},
    {"name": "Indicadores", "description": "Catálogo, séries históricas e resumos."},
    {"name": "ETL", "description": "Coleta e carga dos dados do Banco Central."},
]


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """No startup, garante que o banco esteja pronto (tabelas + catálogo)."""
    try:
        preparar_banco()
        logger.info("Banco de dados preparado com sucesso.")
    except Exception as exc:  # noqa: BLE001
        logger.error("Não foi possível preparar o banco no startup: %s", exc)
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=DESCRICAO,
    openapi_tags=TAGS_METADATA,
    lifespan=lifespan,
    contact={"name": "Projeto Macro-Finanças BCB", "url": "https://www.bcb.gov.br"},
    license_info={"name": "Uso acadêmico"},
)

# CORS liberado: o frontend consome a API; em produção o Nginx faz o proxy de /api.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(indicadores.router)
app.include_router(etl.router)


@app.get(
    "/health",
    tags=["Saúde"],
    response_model=HealthOut,
    summary="Verificação de saúde da API",
)
def health(db: Session = Depends(get_db)):
    """Retorna o status da API e a conectividade com o banco de dados."""
    try:
        db.execute(text("SELECT 1"))
        banco = "conectado"
    except Exception:  # noqa: BLE001
        banco = "indisponível"
    status = "ok" if banco == "conectado" else "degradado"
    return HealthOut(status=status, banco=banco, versao=settings.app_version)


@app.get("/", include_in_schema=False)
def raiz():
    """Redireciona a raiz para a documentação Swagger."""
    return RedirectResponse(url="/docs")
