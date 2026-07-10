# 📊 Painel de Indicadores Macroeconômicos do Banco Central

Solução de nuvem que **coleta, armazena, expõe e visualiza** indicadores
macroeconômicos públicos do Brasil (inflação, juros, câmbio, atividade e
emprego), usando os **Dados Abertos do Banco Central — API SGS**.

Uma única linha de comando (`docker compose up`) sobe todo o ambiente:
banco de dados, API REST documentada, pipeline de ETL e dashboard web responsivo.

---

## 1. Título do projeto

**Macro-Finanças BCB** — Painel de Indicadores Macroeconômicos do Banco Central do Brasil.

## 2. Contexto do curso / laboratório

- **Disciplina:** Fundamentos de Computação em Nuvem
- **Trilha:** AWS Academy Cloud Architecting (pt-BR)
- **Ambiente de implantação:** AWS Academy **Learner Lab** (região `us-east-1`)
- **Natureza:** trabalho acadêmico, com dados públicos e de caráter informativo.

## 3. Objetivo

Transformar dados macroeconômicos públicos — hoje dispersos e em formatos
técnicos — em um **painel confiável, atualizado e fácil de usar**, atendendo aos
requisitos de arquitetura de nuvem: **ETL, banco de dados, API REST documentada,
interface web, containerização e diagrama de arquitetura**.

## 4. Visão geral da arquitetura

```
Navegador --HTTPS--> Frontend (React + Nginx, :443) → Backend API (FastAPI, :8000) → PostgreSQL (:5432)
   (TLS termina no Nginx)                   ↑
                                      ETL (Python) → API SGS do Banco Central
                   Tudo em Docker Compose, executável em 1 instância EC2 (AWS)
```

- O **frontend consome apenas a API REST** — nunca acessa o banco diretamente.
- O **Nginx termina o TLS (HTTPS)**: o navegador fala só com o Nginx pela porta **443**
  (a porta 80 redireciona para 443). O certificado é **autoassinado**, gerado no build da
  imagem — no Learner Lab não há domínio próprio, então o navegador exibe um aviso de
  "conexão não privada" que se aceita para prosseguir.
- O **Nginx** faz *reverse-proxy* de `/api`, `/health` e `/docs` para o backend,
  então o navegador usa caminhos relativos (funciona igual em local e no EC2).
- Diagrama completo (Mermaid + ASCII): [`docs/arquitetura.md`](./docs/arquitetura.md).

## 5. Tecnologias utilizadas

| Camada | Tecnologia |
|---|---|
| Frontend | React 18, Vite, Recharts, Nginx |
| Backend / API | Python 3.12, FastAPI, Uvicorn, Pydantic |
| ETL | Python, httpx (retry/backoff, chunking) |
| ORM / Banco | SQLAlchemy 2.0, PostgreSQL 16 |
| Infraestrutura | Docker, Docker Compose |
| Fonte de dados | API SGS — Dados Abertos do Banco Central do Brasil |

## 6. Estrutura de pastas

```
macro-financas-bcb-aws/
├── docker-compose.yml         # orquestra db, backend, etl e frontend
├── .env.example               # variáveis de ambiente (copie para .env)
├── README.md
├── backend/                   # API FastAPI + ETL
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       ├── main.py            # app, CORS, /health, startup
│       ├── config.py          # configurações (env)
│       ├── database.py        # engine/sessão SQLAlchemy
│       ├── models.py          # tabelas (indicators, indicator_values, etl_runs)
│       ├── schemas.py         # respostas Pydantic (JSON em pt-BR)
│       ├── catalog.py         # catálogo dos 8 indicadores (seed)
│       ├── db_init.py         # espera do banco + criação + seed
│       ├── cli.py             # `python -m app.cli seed`
│       ├── routers/           # endpoints (indicadores, etl)
│       └── services/          # etl_service, indicador_service
├── frontend/                  # dashboard React
│   ├── Dockerfile             # build Vite → Nginx
│   ├── nginx.conf             # estático + proxy /api
│   └── src/                   # componentes, páginas, estilos
├── db/
│   └── init.sql               # schema inicial do PostgreSQL
└── docs/
    ├── arquitetura.md         # diagrama da solução
    └── apresentacao-tecnica.md
```

## 7. Como executar localmente com Docker Compose

**Pré-requisitos:** Docker e Docker Compose instalados.

```bash
# 1. Entrar na pasta do projeto
cd macro-financas-bcb-aws

# 2. Criar o arquivo de ambiente
cp .env.example .env

# 3. Construir as imagens
docker compose build

# 4. Subir os serviços (banco, API e frontend)
docker compose up -d

# 5. Carregar os dados reais do Banco Central (ETL) — ver seção 8
docker compose run --rm etl
```

Verifique se está tudo no ar:

```bash
docker compose ps                       # db e backend devem estar "healthy"
curl http://localhost:8000/health       # {"status":"ok","banco":"conectado",...}
```

Para parar: `docker compose down` (mantém os dados) ou `docker compose down -v`
(apaga também o volume do banco).

## 8. Como executar o ETL

O ETL coleta as séries reais do Banco Central e grava no banco. Há **duas formas**:

**a) Serviço dedicado (recomendado para a carga inicial):**
```bash
docker compose run --rm etl
```
Saída esperada (resumo): `status=sucesso ... registros=~18000` (8 indicadores).

**b) Pela API (sob demanda):**
```bash
# todos os indicadores
curl -X POST http://localhost:8000/api/etl/executar
# apenas um indicador
curl -X POST "http://localhost:8000/api/etl/executar?codigo=ipca"
```

> O ETL é **idempotente**: pode ser reexecutado sem duplicar dados. Cada execução
> fica registrada na tabela `etl_runs`. A coleta completa leva de alguns segundos
> a cerca de um minuto (as séries diárias são baixadas em janelas de 9 anos).

## 9. Como acessar o frontend

Após `docker compose up`, abra no navegador:

- **Local:** <https://localhost/>
- **AWS (EC2):** `https://<IP-público-da-EC2>/`

> O acesso é por **HTTPS** (a porta 80 redireciona para 443). Como o certificado é
> autoassinado, o navegador mostra um aviso de "conexão não privada" — clique em
> **Avançado → Prosseguir** para continuar.

No painel: clique nos **cards** para ver a evolução histórica; use os **filtros**
de indicador e período. Se o gráfico estiver vazio, execute o ETL (seção 8) — há
inclusive um botão **"Executar ETL agora"** no estado vazio.

## 10. Como acessar o Swagger / OpenAPI

- **Swagger UI:** <https://localhost/docs> (via Nginx/HTTPS; em dev local também em `http://localhost:8000/docs`, não exposto na EC2)
- **ReDoc:** <https://localhost/redoc>
- **Especificação OpenAPI (JSON):** <https://localhost/openapi.json>

## 11. Variáveis de ambiente

Definidas em `.env` (veja `.env.example`):

| Variável | Padrão | Descrição |
|---|---|---|
| `POSTGRES_USER` | `macro` | Usuário do PostgreSQL |
| `POSTGRES_PASSWORD` | `macro` | Senha do PostgreSQL |
| `POSTGRES_DB` | `macro` | Nome do banco |
| `DATABASE_URL` | `postgresql+psycopg://macro:macro@db:5432/macro` | Conexão usada pelo backend/ETL |
| `BCB_API_BASE` | `https://api.bcb.gov.br/dados/serie` | URL base da API SGS |
| `ETL_START_DATE` | `01/01/2000` | Data inicial da coleta (dd/mm/aaaa) |
| `TZ` | `America/Sao_Paulo` | Fuso horário dos containers |

> ⚠️ Se alterar usuário/senha/banco, **atualize também** `DATABASE_URL`.

## 12. Implantação na AWS (Academy Learner Lab)

Passo a passo para a região **`us-east-1`**:

### 12.1. Iniciar o laboratório e a instância EC2
1. Inicie o **AWS Academy Learner Lab** e clique em **AWS** para abrir o console.
2. Em **EC2 → Launch Instance**:
   - **AMI:** Amazon Linux 2023
   - **Tipo:** `t3.small` (ou `t3.medium`)
   - **Key pair:** selecione **`vockey`** (par padrão do lab)
   - **IAM instance profile:** **`LabRole`** (não crie roles novas)
   - **Storage:** 20 GB (padrão) é suficiente

### 12.2. Configurar o Security Group (firewall)
Libere as portas de entrada (inbound):
| Porta | Protocolo | Origem | Uso |
|---|---|---|---|
| 22 | TCP | Meu IP | SSH |
| 80 | TCP | 0.0.0.0/0 | Frontend (redireciona para HTTPS) |
| 443 | TCP | 0.0.0.0/0 | Frontend + API + Swagger (tudo via HTTPS) |

> **Só 80 e 443 são abertas ao público.** Todo o tráfego navegador ⇄ EC2 passa
> pelo Nginx em **HTTPS (443)** — a API (`/api`), o `/health` e o Swagger (`/docs`)
> são servidos por *reverse-proxy* sobre TLS. A porta **8000** (backend) **não** é
> exposta à internet: fica publicada só no `localhost` da instância (para debug).
> A porta **5432** (banco) também **não** é aberta — o PostgreSQL fica acessível
> apenas dentro da rede do Docker.

### 12.3. Instalar Docker e Docker Compose (via SSH)
```bash
ssh -i vockey.pem ec2-user@<IP-público-da-EC2>

sudo dnf update -y
sudo dnf install -y docker git
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user
# plugin do Docker Compose
sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -SL https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64 \
  -o /usr/local/lib/docker/cli-plugins/docker-compose
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

# reconecte para aplicar o grupo docker
exit
```

### 12.4. Enviar o projeto e subir
```bash
ssh -i vockey.pem ec2-user@<IP-público-da-EC2>

# opção A: git clone <URL-do-repositório>
# opção B: enviar por SCP a partir da sua máquina:
#   scp -i vockey.pem -r macro-financas-bcb-aws ec2-user@<IP>:~/

cd macro-financas-bcb-aws
cp .env.example .env
docker compose build
docker compose up -d
docker compose run --rm etl
```

### 12.5. Acessar
- **Painel:** `https://<IP-público-da-EC2>/` (a porta 80 redireciona para HTTPS)
- **Swagger:** `https://<IP-público-da-EC2>/docs` (via Nginx/HTTPS)

> O certificado é autoassinado: o navegador exibirá um aviso de "conexão não privada".
> Clique em **Avançado → Prosseguir** — o tráfego navegador ⇄ EC2 já viaja criptografado.

> **Notas do Learner Lab:** a sessão dura ~4 h e o orçamento é limitado; recursos
> podem ser parados entre sessões. Como os serviços usam `restart: unless-stopped`,
> basta `docker compose up -d` novamente. **Evolução futura:** migrar o banco para
> **Amazon RDS (PostgreSQL)** apontando `DATABASE_URL` para o endpoint do RDS.

## 13. Uso dos dados públicos do Banco Central

Os dados vêm do **Sistema Gerenciador de Séries Temporais (SGS)** dos Dados
Abertos do Banco Central. O endpoint usado é:

```
https://api.bcb.gov.br/dados/serie/bcdata.sgs.{codigo}/dados?formato=json&dataInicial=dd/mm/aaaa&dataFinal=dd/mm/aaaa
```

Indicadores coletados (séries SGS):

| Código | Indicador | SGS | Frequência | Unidade |
|---|---|---|---|---|
| `ipca` | IPCA (inflação mensal) | 433 | mensal | % ao mês |
| `ipca-12m` | IPCA acumulado 12 meses | 13522 | mensal | % |
| `selic` | Taxa Selic (meta Copom) | 432 | diária | % ao ano |
| `cdi` | CDI acumulado no mês | 4391 | mensal | % |
| `cambio-usd` | Câmbio USD/BRL (venda) | 1 | diária | R$ |
| `ibc-br` | IBC-Br (atividade econômica) | 24363 | mensal | índice |
| `desemprego` | Desemprego (PNAD Contínua) | 24369 | mensal | % |
| `igpm` | IGP-M | 189 | mensal | % ao mês |

**Tratamento no ETL:** datas convertidas de `dd/mm/aaaa` para ISO, valores de
texto para decimal, séries diárias baixadas em janelas de 9 anos (limite da API),
com *retry/backoff* e *upsert* idempotente. Os **valores** são sempre reais,
obtidos da API — apenas os **metadados** do catálogo ficam no código.

> A taxa de desemprego (PNAD Contínua, IBGE) é disponibilizada **dentro do próprio
> SGS do Banco Central** (série 24369), mantendo a fonte única e oficial.

## 14. Screenshots

Capturas reais da aplicação em execução (dados do Banco Central):

**Dashboard — desktop**

![Dashboard desktop](./docs/img/dashboard-desktop.png)

**Dashboard — mobile (responsivo)**

![Dashboard mobile](./docs/img/dashboard-mobile.png)

**Swagger UI (`/docs`)**

![Swagger UI](./docs/img/swagger.png)

## 15. Troubleshooting

| Problema | Causa provável | Solução |
|---|---|---|
| Painel abre mas cards mostram "—" | ETL ainda não rodou | `docker compose run --rm etl` |
| `curl /health` falha | Backend ainda subindo / banco indisponível | Aguarde `docker compose ps` ficar *healthy*; veja `docker compose logs backend` |
| ETL retorna status `parcial` | Instabilidade momentânea da API do BCB | Reexecute o ETL (é idempotente) |
| Porta 80 ocupada | Outro serviço usando a porta | Ajuste a porta do `frontend` no `docker-compose.yml` (ex.: `8080:80`) |
| Frontend não chama a API | Backend fora do ar | Verifique `docker compose logs backend` e o proxy no `nginx.conf` |
| Erro de conexão ao banco | `DATABASE_URL` divergente das credenciais | Alinhe `DATABASE_URL` com `POSTGRES_*` no `.env` |

Comandos úteis:
```bash
docker compose logs -f backend         # logs da API/ETL
docker compose logs -f frontend        # logs do Nginx
docker compose exec db psql -U macro -d macro -c "SELECT count(*) FROM indicator_values;"
```

## 16. Checklist de avaliação (requisitos atendidos)

| Requisito | Status | Onde |
|---|:--:|---|
| Serviço de coleta e ETL | ✅ | `backend/app/services/etl_service.py`, serviço `etl` |
| Armazenamento em banco persistente | ✅ | PostgreSQL + volume, `db/init.sql`, `models.py` |
| API REST documentada (Swagger/OpenAPI) | ✅ | FastAPI, `/docs`, `/openapi.json` |
| Interface web consumindo a API | ✅ | `frontend/` (React), consome só `/api` |
| Containerização com Docker + Compose | ✅ | `docker-compose.yml`, 2 `Dockerfile` |
| Diagrama de arquitetura | ✅ | `docs/arquitetura.md` |
| `docker-compose.yml` funcional | ✅ | raiz do projeto (validado localmente) |
| Apresentação técnica | ✅ | `docs/apresentacao-tecnica.md` |
| README com instruções completas | ✅ | este arquivo |
| ETL com dados públicos reais | ✅ | API SGS do Banco Central |
| Dashboard com gráficos históricos | ✅ | Recharts, filtros por período |
| Navbar + layout responsivo | ✅ | `Navbar.jsx`, CSS responsivo |
| Paleta azul/verde/dourado | ✅ | `frontend/src/styles/theme.css` |
| Instruções de deploy na AWS | ✅ | seção 12 |
| Frontend não acessa o banco direto | ✅ | proxy Nginx `/api` → backend |

---

**Fonte dos dados:** [Banco Central do Brasil — Dados Abertos (SGS)](https://dadosabertos.bcb.gov.br).
Projeto acadêmico — dados públicos de caráter informativo.
