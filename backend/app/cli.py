"""Interface de linha de comando do ETL.

Uso:
    python -m app.cli seed     # prepara o banco e coleta todos os indicadores

Executada pelo serviço `etl` do Docker Compose para a carga inicial dos dados.
"""

from __future__ import annotations

import logging
import sys

from .database import SessionLocal
from .db_init import preparar_banco
from .services.etl_service import executar_etl

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
logger = logging.getLogger("cli")


def seed() -> int:
    """Prepara o banco e executa o ETL de todos os indicadores."""
    logger.info("Preparando o banco de dados...")
    preparar_banco()
    db = SessionLocal()
    try:
        logger.info("Iniciando coleta de dados do Banco Central...")
        run = executar_etl(db)
        logger.info("Concluído. status=%s registros=%s", run.status, run.records_processed)
        logger.info("Detalhe: %s", run.message)
        return 0 if run.status != "erro" else 1
    finally:
        db.close()


def main() -> int:
    comando = sys.argv[1] if len(sys.argv) > 1 else "seed"
    if comando == "seed":
        return seed()
    logger.error("Comando desconhecido: %s (use 'seed')", comando)
    return 2


if __name__ == "__main__":
    sys.exit(main())
