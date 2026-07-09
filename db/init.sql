-- Esquema do banco de dados (executado na primeira inicialização do PostgreSQL).
-- Reflete os modelos SQLAlchemy do backend. Todos os comandos são idempotentes.

-- Catálogo de indicadores (metadados)
CREATE TABLE IF NOT EXISTS indicators (
    id          SERIAL PRIMARY KEY,
    code        VARCHAR(60)  NOT NULL UNIQUE,
    sgs_code    INTEGER      NOT NULL UNIQUE,
    name        VARCHAR(160) NOT NULL,
    description TEXT         NOT NULL DEFAULT '',
    source      VARCHAR(160) NOT NULL,
    source_url  VARCHAR(400) NOT NULL,
    unit        VARCHAR(40)  NOT NULL,
    frequency   VARCHAR(40)  NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Observações das séries temporais
CREATE TABLE IF NOT EXISTS indicator_values (
    id           SERIAL PRIMARY KEY,
    indicator_id INTEGER       NOT NULL REFERENCES indicators (id) ON DELETE CASCADE,
    date         DATE          NOT NULL,
    value        NUMERIC(20, 6) NOT NULL,
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT now(),
    CONSTRAINT uq_indicator_date UNIQUE (indicator_id, date)
);

CREATE INDEX IF NOT EXISTS ix_indicator_values_indicator_id
    ON indicator_values (indicator_id);
CREATE INDEX IF NOT EXISTS ix_indicator_values_date
    ON indicator_values (date);

-- Histórico de execuções do ETL
CREATE TABLE IF NOT EXISTS etl_runs (
    id                 SERIAL PRIMARY KEY,
    status             VARCHAR(20) NOT NULL,
    started_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    finished_at        TIMESTAMPTZ,
    message            TEXT        NOT NULL DEFAULT '',
    records_processed  INTEGER     NOT NULL DEFAULT 0
);
