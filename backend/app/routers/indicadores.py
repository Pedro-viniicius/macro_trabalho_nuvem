"""Endpoints de indicadores: catálogo, metadados, série histórica e resumo."""

from __future__ import annotations

import datetime as dt

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas import IndicadorOut, PontoSerie, ResumoOut, SerieOut
from ..services import indicador_service

router = APIRouter(prefix="/api/indicadores", tags=["Indicadores"])


def _obter_indicador_ou_404(db: Session, codigo: str):
    indicador = indicador_service.buscar_indicador(db, codigo)
    if indicador is None:
        raise HTTPException(
            status_code=404,
            detail=f"Indicador '{codigo}' não encontrado no catálogo.",
        )
    return indicador


@router.get(
    "",
    response_model=list[IndicadorOut],
    summary="Lista o catálogo de indicadores",
    description="Retorna todos os indicadores disponíveis com seus metadados.",
)
def listar_indicadores(db: Session = Depends(get_db)):
    return indicador_service.listar_indicadores(db)


@router.get(
    "/{codigo}",
    response_model=IndicadorOut,
    summary="Metadados de um indicador",
    description="Aceita o slug (ex.: `ipca`) ou o código numérico do SGS (ex.: `433`).",
)
def obter_indicador(codigo: str, db: Session = Depends(get_db)):
    return _obter_indicador_ou_404(db, codigo)


@router.get(
    "/{codigo}/series",
    response_model=SerieOut,
    summary="Série histórica do indicador",
    description=(
        "Retorna a evolução histórica do indicador. Pode ser filtrada por período "
        "usando os parâmetros `inicio` e `fim` no formato AAAA-MM-DD."
    ),
)
def obter_series(
    codigo: str,
    inicio: dt.date | None = Query(
        None, description="Data inicial do filtro (AAAA-MM-DD)"
    ),
    fim: dt.date | None = Query(None, description="Data final do filtro (AAAA-MM-DD)"),
    db: Session = Depends(get_db),
):
    indicador = _obter_indicador_ou_404(db, codigo)
    valores = indicador_service.obter_serie(db, indicador, inicio, fim)
    serie = [PontoSerie(data=v.date, valor=v.value) for v in valores]
    return SerieOut(
        codigo=indicador.code,
        nome=indicador.name,
        unidade=indicador.unit,
        frequencia=indicador.frequency,
        total_pontos=len(serie),
        inicio=serie[0].data if serie else None,
        fim=serie[-1].data if serie else None,
        serie=serie,
    )


@router.get(
    "/{codigo}/resumo",
    response_model=ResumoOut,
    summary="Resumo e último valor do indicador",
    description=(
        "Retorna o valor mais recente, a variação em relação à observação anterior "
        "e estatísticas (mínimo, máximo, média e total de pontos)."
    ),
)
def obter_resumo(codigo: str, db: Session = Depends(get_db)):
    indicador = _obter_indicador_ou_404(db, codigo)
    return indicador_service.calcular_resumo(db, indicador)
