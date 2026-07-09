"""Consultas de indicadores: catálogo, série histórica e resumo estatístico."""

from __future__ import annotations

import datetime as dt

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..models import Indicator, IndicatorValue


def listar_indicadores(db: Session) -> list[Indicator]:
    """Retorna todos os indicadores do catálogo, ordenados por nome."""
    return list(db.execute(select(Indicator).order_by(Indicator.name)).scalars().all())


def buscar_indicador(db: Session, codigo: str) -> Indicator | None:
    """Localiza um indicador pelo slug (code) ou pelo código numérico do SGS."""
    indicador = db.execute(
        select(Indicator).where(Indicator.code == codigo)
    ).scalar_one_or_none()
    if indicador is None and codigo.isdigit():
        indicador = db.execute(
            select(Indicator).where(Indicator.sgs_code == int(codigo))
        ).scalar_one_or_none()
    return indicador


def obter_serie(
    db: Session,
    indicador: Indicator,
    inicio: dt.date | None = None,
    fim: dt.date | None = None,
) -> list[IndicatorValue]:
    """Retorna a série histórica do indicador, filtrada por período (opcional)."""
    consulta = select(IndicatorValue).where(IndicatorValue.indicator_id == indicador.id)
    if inicio is not None:
        consulta = consulta.where(IndicatorValue.date >= inicio)
    if fim is not None:
        consulta = consulta.where(IndicatorValue.date <= fim)
    consulta = consulta.order_by(IndicatorValue.date)
    return list(db.execute(consulta).scalars().all())


def calcular_resumo(db: Session, indicador: Indicator) -> dict:
    """Calcula último valor, variação e estatísticas (mín/máx/média) do indicador."""
    minimo, maximo, media, total = db.execute(
        select(
            func.min(IndicatorValue.value),
            func.max(IndicatorValue.value),
            func.avg(IndicatorValue.value),
            func.count(IndicatorValue.id),
        ).where(IndicatorValue.indicator_id == indicador.id)
    ).one()

    ultimos = list(
        db.execute(
            select(IndicatorValue)
            .where(IndicatorValue.indicator_id == indicador.id)
            .order_by(IndicatorValue.date.desc())
            .limit(2)
        )
        .scalars()
        .all()
    )
    ultimo = ultimos[0] if ultimos else None
    anterior = ultimos[1] if len(ultimos) > 1 else None

    variacao_absoluta = None
    variacao_percentual = None
    if ultimo is not None and anterior is not None:
        variacao_absoluta = ultimo.value - anterior.value
        if anterior.value != 0:
            variacao_percentual = float(variacao_absoluta / anterior.value * 100)

    return {
        "codigo": indicador.code,
        "nome": indicador.name,
        "unidade": indicador.unit,
        "frequencia": indicador.frequency,
        "ultimo_valor": ultimo.value if ultimo else None,
        "ultima_data": ultimo.date if ultimo else None,
        "valor_anterior": anterior.value if anterior else None,
        "variacao_absoluta": variacao_absoluta,
        "variacao_percentual": variacao_percentual,
        "minimo": minimo,
        "maximo": maximo,
        "media": float(media) if media is not None else None,
        "total_pontos": int(total or 0),
    }
