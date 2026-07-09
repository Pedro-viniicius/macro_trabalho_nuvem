"""Endpoint para disparar o pipeline de ETL sob demanda."""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas import ExecucaoEtlOut
from ..services.etl_service import executar_etl

router = APIRouter(prefix="/api/etl", tags=["ETL"])


@router.post(
    "/executar",
    response_model=ExecucaoEtlOut,
    summary="Executa a coleta de dados (ETL)",
    description=(
        "Dispara o pipeline de ETL que coleta as séries da API pública do Banco "
        "Central e as grava no banco. Sem parâmetros, coleta todos os indicadores; "
        "informe `codigo` para coletar apenas um. A operação é síncrona e pode "
        "levar alguns segundos até cerca de um minuto."
    ),
)
def executar(
    codigo: str | None = Query(
        None,
        description="Slug ou código SGS do indicador a coletar. Vazio = todos.",
    ),
    db: Session = Depends(get_db),
):
    return executar_etl(db, codigo)
