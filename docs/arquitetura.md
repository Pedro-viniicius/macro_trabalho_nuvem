# Arquitetura da Solução

Painel de Indicadores Macroeconômicos do Banco Central — visão de arquitetura.

## 1. Diagrama de componentes (Mermaid)

```mermaid
flowchart TB
    user["👤 Usuário (Navegador)"]

    subgraph AWS["☁️ AWS Academy Learner Lab — Instância EC2 (us-east-1)"]
        subgraph COMPOSE["🐳 Docker Compose (rede interna)"]
            front["Frontend<br/>React + Vite + Nginx<br/>porta 80"]
            api["Backend API<br/>FastAPI + Uvicorn<br/>porta 8000<br/>Swagger em /docs"]
            etl["Serviço ETL<br/>(módulo Python)"]
            db[("PostgreSQL 16<br/>porta 5432<br/>volume persistente")]
        end
    end

    bcb["🏦 API SGS — Dados Abertos<br/>Banco Central do Brasil<br/>api.bcb.gov.br"]

    user -->|HTTP 80| front
    front -->|proxy /api, /docs| api
    api -->|SQL| db
    etl -->|grava séries| db
    api -.->|POST /api/etl/executar| etl
    etl -->|coleta HTTPS| bcb

    classDef frontend fill:#0B3D91,stroke:#082f70,color:#fff;
    classDef backend fill:#1B8A5A,stroke:#136443,color:#fff;
    classDef database fill:#D4AF37,stroke:#b8901f,color:#111827;
    classDef fonte fill:#F8FAFC,stroke:#94a3b8,color:#111827;
    class front frontend;
    class api,etl backend;
    class db database;
    class bcb,user fonte;
```

## 2. Fluxo de dados

```mermaid
sequenceDiagram
    participant N as Navegador
    participant F as Frontend (Nginx)
    participant A as Backend (FastAPI)
    participant D as PostgreSQL
    participant B as API BCB (SGS)

    Note over A,B: Etapa de ETL (carga de dados)
    A->>B: GET séries (chunks de 9 anos)
    B-->>A: JSON [{data, valor}, ...]
    A->>D: UPSERT indicator_values
    A->>D: registra etl_runs

    Note over N,D: Uso do painel
    N->>F: acessa http://host/
    F-->>N: HTML/JS (React)
    N->>F: GET /api/indicadores/{codigo}/series
    F->>A: proxy para backend:8000
    A->>D: SELECT série
    D-->>A: linhas
    A-->>F: JSON (pt-BR)
    F-->>N: renderiza gráfico
```

## 3. Camadas e responsabilidades

| Camada | Tecnologia | Responsabilidade |
|--------|------------|------------------|
| **Interface web** | React + Vite + Recharts + Nginx | Dashboard responsivo; consome **apenas** a API REST |
| **API REST** | FastAPI + Uvicorn | Expõe indicadores, séries e resumos; Swagger/OpenAPI; dispara ETL |
| **ETL** | Python (httpx) | Coleta, normaliza e carrega as séries do BCB |
| **Banco de dados** | PostgreSQL 16 | Persiste indicadores, séries e histórico de ETL |
| **Fonte** | API SGS do Banco Central | Dados públicos oficiais |
| **Infraestrutura** | Docker Compose sobre EC2 | Empacota e executa todos os serviços |

## 4. Princípios de arquitetura atendidos

- **Separação de responsabilidades:** frontend, API, ETL e banco são componentes independentes.
- **Frontend nunca acessa o banco:** todo acesso a dados passa pela API REST. O Nginx faz o *reverse-proxy* de `/api` para o backend, então o navegador usa caminhos relativos (sem CORS/URL fixa).
- **Idempotência:** o ETL usa *upsert* por `(indicator_id, date)` — pode ser reexecutado sem duplicar dados.
- **Observabilidade:** cada execução do ETL é registrada em `etl_runs` (status, mensagem, registros).
- **Portabilidade:** um único `docker compose up` sobe a solução completa em qualquer host com Docker (local ou EC2).

## 5. Diagrama alternativo (ASCII, caso o Mermaid não renderize)

```
                         ┌─────────────────────────────────────────────────────────┐
                         │   AWS Academy Learner Lab — Instância EC2 (us-east-1)     │
                         │                                                           │
                         │   ┌───────────────  Docker Compose  ──────────────────┐  │
  ┌───────────┐   HTTP   │   │  ┌───────────┐    /api    ┌───────────┐           │  │
  │ Navegador │────:80───┼──►│  │ Frontend  │──proxy────►│  Backend  │           │  │
  │ (usuário) │          │   │  │React+Nginx│            │  FastAPI  │──┐        │  │
  └───────────┘          │   │  └───────────┘            └───────────┘  │ SQL    │  │
                         │   │                                 ▲        ▼        │  │
                         │   │                            POST │   ┌───────────┐ │  │
                         │   │                            /etl │   │PostgreSQL │ │  │
                         │   │                       ┌─────────┴─┐ │  (volume) │ │  │
                         │   │                       │ ETL (Py)  │►└───────────┘ │  │
                         │   │                       └─────┬─────┘               │  │
                         │   └─────────────────────────────┼─────────────────────┘  │
                         └─────────────────────────────────┼────────────────────────┘
                                                           │ HTTPS
                                                           ▼
                                         ┌──────────────────────────────────┐
                                         │  API SGS — Banco Central do Brasil │
                                         │        (api.bcb.gov.br)            │
                                         └──────────────────────────────────┘
```
