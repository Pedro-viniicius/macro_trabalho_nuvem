# Imagem do backend (API FastAPI + ETL)
FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    TZ=America/Sao_Paulo

WORKDIR /app

# curl é usado pelo healthcheck do docker-compose
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

EXPOSE 8000

# Inicia a API. O ETL é acionado por comando (serviço `etl` ou endpoint).
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
