# Apresentação Técnica

> Painel de Indicadores Macroeconômicos do Banco Central
> Disciplina: **Fundamentos de Computação em Nuvem** — AWS Academy Cloud Architecting

---

## 1. Título

**Painel de Indicadores Macroeconômicos do Banco Central do Brasil**

Uma solução de nuvem que coleta, armazena, expõe e visualiza indicadores
econômicos e financeiros públicos (inflação, juros, câmbio, atividade e emprego)
usando os **Dados Abertos do Banco Central (API SGS)**.

Equipe/autor: _preencher_ · Data: _preencher_

---

## 2. Problema

- Os dados macroeconômicos oficiais existem, mas ficam **dispersos** em APIs e
  planilhas técnicas, com formatos pouco amigáveis (datas `dd/mm/aaaa`, valores
  como texto, séries com códigos numéricos).
- É difícil para o cidadão, o estudante ou o analista **acompanhar a evolução
  histórica** de indicadores como IPCA, Selic, câmbio e desemprego de forma
  integrada e visual.
- Consultas diretas à fonte não oferecem **catálogo, filtros, resumo estatístico
  nem visualização**.

**Como transformar dados públicos brutos em um painel confiável, atualizado e fácil de usar?**

---

## 3. Objetivo da solução

Construir uma aplicação de nuvem **minimalista, profissional e responsiva** que:

- **Coleta (ETL)** as séries diretamente da fonte oficial;
- **Armazena** os dados tratados em banco relacional;
- **Expõe** tudo por uma **API REST documentada (Swagger/OpenAPI)**;
- **Visualiza** a evolução histórica em um **dashboard** com cards e gráficos;
- Roda com **um único comando** (`docker compose up`) em ambiente local ou **AWS**.

---

## 4. Fontes de dados

Todos os indicadores vêm do **Sistema Gerenciador de Séries Temporais (SGS)** do
Banco Central — Dados Abertos (`https://api.bcb.gov.br`).

| Indicador | Série SGS | Frequência | Unidade |
|---|---|---|---|
| IPCA — inflação mensal | 433 | mensal | % ao mês |
| IPCA acumulado 12 meses | 13522 | mensal | % |
| Taxa Selic (meta Copom) | 432 | diária | % ao ano |
| CDI acumulado no mês | 4391 | mensal | % |
| Câmbio USD/BRL (venda) | 1 | diária | R$ |
| IBC-Br (atividade econômica) | 24363 | mensal | índice |
| Taxa de desemprego (PNAD Contínua) | 24369 | mensal | % |
| IGP-M | 189 | mensal | % ao mês |

> Os **metadados** (código, nome, unidade) são configuração do sistema; os
> **valores** são coletados em tempo real da API real — nada é fixado no código.

---

## 5. Arquitetura

```
Navegador → Frontend (Nginx) → Backend API (FastAPI) → PostgreSQL
                                     ↑
                                  ETL (Python) → API SGS do Banco Central
     Tudo em Docker Compose, executado em 1 instância EC2 (AWS)
```

- **Separação de responsabilidades:** frontend, API, ETL e banco independentes.
- **Frontend nunca acessa o banco** — o Nginx faz *reverse-proxy* de `/api` para a API.
- Diagrama completo (Mermaid + ASCII) em [`arquitetura.md`](./arquitetura.md).

---

## 6. Pipeline ETL

**Extract → Transform → Load**, com tratamento de dados e observabilidade:

- **Extract:** requisições HTTP à API SGS, em **janelas de 9 anos** (respeitando o
  limite de ~10 anos das séries diárias), com **retry + backoff exponencial**.
- **Transform:** normalização de **datas** (`dd/mm/aaaa` → ISO), **valores**
  (texto → decimal), unidades e metadados; descarte de pontos vazios.
- **Load:** **upsert idempotente** por `(indicador, data)` — reexecutar não duplica.
- **Auditoria:** cada execução é registrada em `etl_runs` (status, mensagem, nº de registros).
- **Resiliência:** uma janela sem dados (HTTP 404, ex.: período anterior ao início
  da série) é tratada como vazia, sem abortar o indicador.

Acionamento: serviço `etl` do Compose **ou** endpoint `POST /api/etl/executar`.

---

## 7. API REST e Swagger

Construída em **FastAPI** — documentação **OpenAPI 3.1** gerada automaticamente.

| Método | Rota | Função |
|---|---|---|
| GET | `/health` | Saúde da API + banco |
| GET | `/api/indicadores` | Catálogo de indicadores |
| GET | `/api/indicadores/{codigo}` | Metadados de um indicador |
| GET | `/api/indicadores/{codigo}/series` | Série histórica (filtro por período) |
| GET | `/api/indicadores/{codigo}/resumo` | Último valor, variação e estatísticas |
| POST | `/api/etl/executar` | Dispara a coleta de dados |
| GET | `/docs` · `/redoc` · `/openapi.json` | Documentação interativa |

Respostas em **JSON limpo e em português**; erros tratados (404, 502) e descritos no Swagger.

---

## 8. Banco de dados

**PostgreSQL 16** — esquema simples e extensível:

- **`indicators`** — catálogo (código, código SGS, nome, descrição, fonte, unidade, frequência).
- **`indicator_values`** — série temporal (`indicator_id`, `date`, `value`); **UNIQUE(indicator_id, date)** garante idempotência.
- **`etl_runs`** — histórico de execuções do ETL.

Persistência garantida por **volume Docker**; schema criado por `db/init.sql` e pelos modelos SQLAlchemy (idempotentes).

---

## 9. Interface web

Dashboard em **React + Vite + Recharts**, servido por **Nginx**:

- **Navbar** superior com identidade visual;
- **Cards** com o último valor de cada indicador e a **variação** (▲/▼);
- **Gráfico histórico** (área/linha) com a evolução ao longo dos anos;
- **Filtros** por indicador e por período (1, 5, 10 anos, tudo);
- Estados de **carregando** e **vazio**, contraste acessível e **layout responsivo**;
- **Paleta:** azul (`#0B3D91`), verde (`#1B8A5A`) e dourado (`#D4AF37`); textos em português.
- Consome **apenas** a API REST.

---

## 10. Docker e Docker Compose

Quatro serviços orquestrados:

| Serviço | Imagem | Papel |
|---|---|---|
| `db` | postgres:16-alpine | Banco de dados (com healthcheck e volume) |
| `backend` | build `./backend` | API FastAPI + ETL |
| `etl` | mesma do backend | Carga inicial sob demanda (profile `etl`) |
| `frontend` | build `./frontend` (Nginx) | Interface web |

- `depends_on` com `condition: service_healthy` garante a ordem de subida.
- `.env` centraliza as configurações; healthchecks em `db` e `backend`.
- Sobe a solução inteira com **um comando**.

---

## 11. Implantação na AWS

Alvo: **AWS Academy Learner Lab** (região `us-east-1`).

1. Iniciar o Learner Lab e criar uma instância **EC2** (Amazon Linux 2023, `t3.small`),
   par de chaves **`vockey`**, perfil **`LabRole`**.
2. **Security Group:** liberar portas **22** (SSH), **80** (frontend) e **8000** (API/Swagger).
3. Instalar **Docker + Compose**, copiar o projeto, `cp .env.example .env`.
4. `docker compose up -d` e `docker compose run --rm etl`.
5. Acessar `http://<IP-EC2>/` (painel) e `http://<IP-EC2>:8000/docs` (Swagger).

Passo a passo detalhado no [`README.md`](../README.md). Evolução futura: mover o
banco para **Amazon RDS** (gerenciado).

---

## 12. Demonstração

Roteiro sugerido (validado localmente):

1. `docker compose up -d` → serviços sobem (db e backend **healthy**).
2. `docker compose run --rm etl` → coleta real (**8 indicadores, ~18 mil registros**).
3. Abrir o **painel** → cards com valores atuais (ex.: Selic **14,25% a.a.**, câmbio **R$ 5,19**, desemprego **5,6%**).
4. Selecionar indicadores e períodos → **gráficos históricos** (ex.: CDI de 2016 a 2026).
5. Abrir **`/docs`** → testar os endpoints direto no Swagger.

---

## 13. Como o projeto atende à rubrica

| Critério (nível Excelente 80–100) | Como é atendido |
|---|---|
| **API REST completa, organizada e documentada** | FastAPI, 7 endpoints, Swagger/OpenAPI 3.1, JSON em pt-BR, erros tratados |
| **ETL completo com tratamento de dados** | Extract/Transform/Load, normalização, retry/backoff, upsert idempotente, log em `etl_runs` |
| **Containerização com Docker Compose** | 4 serviços, healthchecks, volume, `.env`, um comando |
| **Deploy AWS estável e coerente** | EC2 + Docker Compose no Learner Lab, guia passo a passo |
| **Documentação Swagger completa** | Gerada automaticamente, com tags, descrições e schemas |

Requisitos obrigatórios: coleta/ETL ✔ · banco persistente ✔ · API REST + Swagger ✔ ·
interface web consumindo a API ✔ · Docker Compose ✔ · diagrama de arquitetura ✔.

---

## 14. Conclusão

- A solução transforma **dados públicos brutos** do Banco Central em um **painel
  confiável, visual e fácil de executar**.
- Arquitetura **modular e portável**: sobe igual em uma máquina local ou em uma
  instância **EC2** da AWS.
- **Dados reais**, tratados e persistidos; **API documentada**; **frontend
  responsivo** — atendendo a todos os requisitos da disciplina.
- **Extensível:** novos indicadores exigem apenas uma linha no catálogo; o banco
  pode evoluir para **Amazon RDS**.

**Obrigado!**
