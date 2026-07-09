"""Configurações da aplicação, carregadas de variáveis de ambiente (.env)."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Parâmetros globais da API e do ETL.

    Os valores podem ser sobrescritos por variáveis de ambiente de mesmo nome
    (ex.: DATABASE_URL, BCB_API_BASE). Ver arquivo .env.example.
    """

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Identificação da API
    app_name: str = "API de Indicadores Macroeconômicos do Banco Central"
    app_version: str = "1.0.0"

    # Banco de dados (PostgreSQL via driver psycopg 3)
    database_url: str = "postgresql+psycopg://macro:macro@db:5432/macro"

    # Fonte de dados: API SGS de Dados Abertos do Banco Central do Brasil
    bcb_api_base: str = "https://api.bcb.gov.br/dados/serie"

    # Data inicial da coleta histórica (formato dd/mm/aaaa)
    etl_start_date: str = "01/01/2000"

    # Tempo máximo (segundos) por requisição HTTP à fonte
    etl_timeout: int = 60

    # Número de tentativas em caso de falha de rede na coleta
    etl_max_retries: int = 3


settings = Settings()
