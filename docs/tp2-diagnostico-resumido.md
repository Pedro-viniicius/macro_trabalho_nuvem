# TP2 — Diagnóstico Resumido · Macro-Finanças BCB

> **Disciplina:** GCT0149 – Fundamentos de Computação em Nuvem · **Semestre:** 2026/1
> **Trabalho:** TP2 – Arquitetura de Serviços em Nuvem com API, Docker e ETL
> **Projeto auditado:** `macro-financas-bcb-aws`
> **Guia completo (HTML):** [`tp2-guia-explicacao-projeto.html`](./tp2-guia-explicacao-projeto.html)

Documento honesto e baseado em evidências reais do repositório. Cada afirmação cita o
caminho do arquivo; o que não existe está marcado como **não encontrado / incompleto**.

---

## 1. Resumo do projeto

Painel que **coleta, trata, armazena, expõe e visualiza** indicadores macroeconômicos
públicos do Brasil (inflação, juros, câmbio, atividade, emprego), a partir dos **Dados
Abertos do Banco Central — API SGS**.

- **Fluxo:** API pública (SGS/BCB) → **ETL** (Python/httpx) → **PostgreSQL 16** → **API REST**
  (FastAPI, documentada com Swagger) → **Frontend** (React/Vite/Recharts + Nginx) → Usuário.
- **Orquestração:** tudo em **Docker Compose** (4 serviços) — sobe com um comando.
- **Regra de arquitetura atendida:** o frontend consome **apenas** `/api`, nunca o banco.
- **Dados reais:** só os **metadados** ficam no código (`backend/app/catalog.py`); os
  **valores** são coletados da API oficial em runtime.
- **Implantado e no ar na AWS:** EC2 + Docker Compose — `http://98.91.241.246/` (frontend),
  `/docs` (Swagger), ETL executado na nuvem = **18.068 registros** reais. (Lab temporário:
  a URL responde enquanto a instância estiver ligada.)

**Stack:** Python 3.12, FastAPI, SQLAlchemy 2.0, PostgreSQL 16, httpx (backend);
React 18, Vite, Recharts, Nginx (frontend); Docker + Docker Compose (infra).

---

## 2. Checklist de requisitos

Legenda: ✅ atende · ⚠️ ressalva (confirmar ao vivo)

| # | Requisito do TP2 | Status | Evidência |
|---|---|:--:|---|
| 1 | Consome **API pública** | ✅ | `backend/app/services/etl_service.py`, `backend/app/catalog.py` (SGS/BCB) |
| 2 | **Pipeline ETL** | ✅ | `etl_service.py` (extract/transform/load, retry, upsert), serviço `etl` no compose |
| 3 | **Banco de dados** persistente | ✅ | `db/init.sql`, `backend/app/models.py`, volume `dados_postgres` |
| 4 | **API REST** documentada | ✅ | `backend/app/main.py`, `routers/indicadores.py`, `routers/etl.py` (7 endpoints) |
| 5 | **Interface web** consome a API | ✅ | `frontend/src/api.js`, `frontend/src/pages/Dashboard.jsx` |
| 6 | **Docker** (containers) | ✅ | `backend/Dockerfile`, `frontend/Dockerfile` (multi-stage) |
| 7 | **Docker Compose** funcional | ✅ | `docker-compose.yml` (4 serviços, healthchecks, volume) |
| 8 | **Deploy na AWS** | ✅ | **No ar**: EC2 `i-0aa83b3c4395c38de` · `http://98.91.241.246/` · Swagger `/docs` · ETL na nuvem (18.068 reg.) |
| 9 | **Diagrama de arquitetura** | ✅ | `docs/arquitetura.md` (Mermaid + ASCII) |
| 10 | **README** com execução | ✅ | `README.md` (16 seções) |
| 11 | Frontend **não** acessa o banco | ✅ | `frontend/nginx.conf` (proxy `/api`), `frontend/src/api.js` |
| 12 | **Swagger/OpenAPI** (obrigatório) | ✅ | `/docs`, `/redoc`, `/openapi.json`, `docs/img/swagger.png` |
| 13 | `docker-compose.yml` (obrigatório) | ⚠️ | Presente e correto; **rode ao vivo** antes de apresentar |

**Placar:** **10/10** requisitos obrigatórios atendidos — inclusive a **execução na AWS** (implantada e testada).

---

## 3. Estimativa de nota por rubrica (0–100)

| Critério | Maturidade | Nota | Justificativa |
|---|---|:--:|---|
| 1. Implementação da API REST | Excelente | **92** | FastAPI, 7 endpoints, Pydantic, respostas pt-BR |
| 2. Pipeline ETL e tratamento | Excelente | **92** | E-T-L real, retry/backoff, upsert idempotente, auditoria `etl_runs` |
| 3. Docker e containerização | Excelente | **93** | 4 serviços, healthchecks, `depends_on: healthy`, volume, multi-stage |
| 4. **Implantação/execução na AWS** | **Bom/Excelente** | **88** | **Implantado e no ar** em EC2 + Docker Compose; ETL rodou na nuvem (18.068 reg.); SG só 80/8000 |
| 5. Documentação Swagger/OpenAPI | Excelente | **93** | Automático, com tags, `summary` e schemas |

> **Leitura:** os **5 critérios** agora em nível **Bom/Excelente**, inclusive a **AWS** (executada).
> Para "Excelente" pleno no critério 4: coletar prints do console AWS e (evolução) migrar o banco p/ RDS.

---

## 4. Principais riscos

1. **Lab AWS temporário (maior atenção).** A URL `http://98.91.241.246/` só responde com a
   instância **ligada** — ligue a EC2 antes de apresentar. A Vercel serve de redundância.
2. **Custo/sessão do lab.** Encerre os recursos após usar (`terminate-instances` + limpar SG,
   key pair e bucket S3) para não consumir orçamento.
3. **Ausência de testes automatizados** (`não encontrado`) — pode ser cobrado em perguntas.
4. **CORS liberado (`allow_origins=["*"]`)** em `main.py` — aceitável para avaliação, mas
   citar como ponto de hardening se perguntarem sobre segurança.
5. **Só GET/POST (sem PUT/DELETE)** — decisão de projeto (dados somente-leitura); ter a
   justificativa pronta.

---

## 5. Top 10 melhorias urgentes

1. **Ligar a instância EC2** antes da defesa e confirmar `http://98.91.241.246/` + `/docs`. ← lab temporário
2. **Capturar prints do console AWS** (EC2 "running", Security Group) para anexar como evidência.
3. Testar um endpoint **ao vivo no Swagger** (`/docs` → "Try it out") durante a defesa (na AWS ou local).
4. Adicionar **tabela de endpoints** ao `README.md` (método + rota + descrição).
5. Incluir **testes automatizados mínimos** (parsing do ETL + um teste de endpoint).
6. Registrar a **URL pública** (EC2 e Vercel) no README e nos slides.
7. **Agendamento automático** do ETL (cron/APScheduler) para atualização diária.
8. **Hardening de segurança**: CORS restrito, secrets fora do `.env`, containers não-root.
9. Coletar **screenshots atualizados** do painel e do Swagger (já há base em `docs/img/`).
10. **Encerrar os recursos AWS** ao terminar (evitar custo do lab): `terminate-instances` + limpar SG/key/bucket.

---

## 6. Pontos de fala para a apresentação

- **Abertura:** "Painel que consome os **dados abertos do Banco Central** e entrega macroeconomia pronta para leitura."
- **Arquitetura:** "Fluxo do TP2 — **API pública → ETL → banco → API REST → frontend** — cada peça um container, tudo num `docker compose up`."
- **ETL:** "Extrai em **janelas de 9 anos** com **retry**, transforma datas/valores, grava com **upsert idempotente** — reexecuta sem duplicar."
- **API REST + Swagger:** "FastAPI com **Swagger automático** em `/docs`; testo o `GET /api/indicadores` ao vivo."
- **Banco:** "PostgreSQL, 3 tabelas, **volume** para persistir, **chave única** por indicador+data."
- **Frontend:** "React com gráficos; consome **apenas a API** — Nginx faz proxy de `/api`, o navegador nunca vê o banco."
- **Docker:** "Banco, API, ETL e frontend containerizados; sobe igual em qualquer máquina."
- **AWS:** "Está **no ar na AWS**, numa EC2 com Docker Compose — abro `http://98.91.241.246/` e o Swagger em `/docs` agora. O ETL rodou na nuvem (18.068 registros). Entrega via SSM + S3, só portas 80/8000 abertas. Vercel como redundância."
- **Fechamento:** "Cumpre o TP2 de ponta a ponta, com **dados reais e oficiais** do Banco Central."

---

*Gerado a partir da auditoria do repositório `macro-financas-bcb-aws`. Fonte dos dados:
Banco Central do Brasil — Dados Abertos (SGS). Projeto acadêmico, dados públicos.*
