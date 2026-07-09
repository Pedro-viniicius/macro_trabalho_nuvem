"""Preparação do banco de dados: espera de disponibilidade, criação de
tabelas e seed do catálogo de indicadores. Usado no startup da API e pela CLI.
"""

from __future__ import annotations

import logging
import time

from sqlalchemy import select, text
from sqlalchemy.exc import OperationalError

from .catalog import catalogo_seed
from .database import Base, SessionLocal, engine
from .models import Indicator

logger = logging.getLogger("db")


def aguardar_banco(tentativas: int = 20, espera: float = 2.0) -> None:
    """Aguarda o PostgreSQL ficar disponível (útil no primeiro `up` do Compose)."""
    for tentativa in range(1, tentativas + 1):
        try:
            with engine.connect() as conexao:
                conexao.execute(text("SELECT 1"))
            return
        except OperationalError:
            logger.info("Aguardando o banco de dados... (%s/%s)", tentativa, tentativas)
            time.sleep(espera)
    # Última tentativa: se ainda falhar, deixa a exceção propagar.
    with engine.connect() as conexao:
        conexao.execute(text("SELECT 1"))


def semear_catalogo() -> int:
    """Insere no banco os indicadores do catálogo que ainda não existem (idempotente)."""
    db = SessionLocal()
    try:
        existentes = {linha[0] for linha in db.execute(select(Indicator.code)).all()}
        novos = [item for item in catalogo_seed() if item["code"] not in existentes]
        if novos:
            db.add_all([Indicator(**item) for item in novos])
            db.commit()
            logger.info("Catálogo semeado: %s novo(s) indicador(es).", len(novos))
        return len(novos)
    finally:
        db.close()


def preparar_banco() -> None:
    """Garante que o banco esteja pronto: tabelas criadas e catálogo semeado."""
    aguardar_banco()
    Base.metadata.create_all(bind=engine)
    semear_catalogo()
