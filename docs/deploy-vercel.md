# Deploy na Vercel (versão serverless)

Esta é uma **variante de implantação** do projeto Macro-Finanças BCB, criada para
publicar o painel rapidamente na **Vercel** enquanto os créditos da AWS não estão
disponíveis. A versão Docker/AWS (com PostgreSQL + ETL + Nginx) **permanece
intacta** — esta apenas oferece um segundo caminho de deploy.

## 🌐 Ambiente publicado

- **Painel (produção):** <https://frontend-psi-gules-91.vercel.app>
- **API / Swagger:** <https://frontend-psi-gules-91.vercel.app/docs>
- **Health:** <https://frontend-psi-gules-91.vercel.app/health>

> Observação: as URLs com o nome do time (`...pedro-queirozs-projects.vercel.app`)
> exigem login SSO da Vercel; use o alias público acima.

## Diferença em relação à versão Docker/AWS

| Aspecto | Versão Docker/AWS | Versão Vercel (esta) |
|---|---|---|
| Frontend | React/Vite servido por Nginx | React/Vite (build estático da Vercel) |
| Backend | FastAPI em contêiner | FastAPI como **Função Serverless** (`api/index.py`) |
| Dados | PostgreSQL populado por ETL | Buscados **ao vivo** da API SGS do BCB, com **cache em memória (6h)** |
| ETL | Serviço/《container》dedicado | Não há carga; a coleta acontece sob demanda no primeiro acesso |
| Contrato da API | `/api/...`, `/health`, `/docs` | **Idêntico** — o frontend não muda |

Como o **contrato da API é o mesmo**, o frontend é exatamente o mesmo código nas
duas versões. Muda apenas a origem dos dados.

## Estrutura usada no deploy

O deploy é feito com a **raiz em `frontend/`** (para a Vercel não detectar o
`backend/` Docker como um segundo serviço):

```
frontend/
├── vercel.json          # framework vite + função python + rewrites
├── api/
│   ├── index.py         # FastAPI serverless (dados ao vivo do BCB, com cache)
│   └── requirements.txt # fastapi + httpx
└── src/ ...             # o mesmo app React
```

Principais pontos do `frontend/vercel.json`:
- `framework: "vite"` → build automático do frontend;
- `functions."api/index.py".maxDuration: 300` → tempo suficiente para coletar
  séries diárias longas (Selic, câmbio) no primeiro acesso;
- `rewrites` → encaminham `/api/*`, `/health`, `/docs`, `/redoc` e `/openapi.json`
  para a função Python.

## Como publicar (ou republicar)

Pré-requisitos: `vercel` CLI instalado e autenticado (`vercel login`).

```bash
cd macro-financas-bcb-aws/frontend

# Deploy de pré-visualização (preview)
vercel deploy --scope <seu-time>

# Deploy de produção
vercel deploy --prod --scope <seu-time>
```

> O `--scope` é o time/conta da Vercel (ex.: `pedro-queirozs-projects`). Sem ele,
> o CLI pergunta interativamente.

## Observações e limitações

- **Primeiro acesso a cada série diária** (Selic, câmbio) pode levar alguns
  segundos, pois busca ~26 anos em janelas na API do BCB. Depois, o resultado
  fica em cache por 6 horas e as respostas são instantâneas.
- O cache é **em memória por instância**; a Vercel pode reciclar instâncias, o que
  ocasionalmente reaquece o cache. Não há perda de dado — apenas uma coleta a mais.
- Os dados continuam sendo **reais e oficiais** (API SGS do Banco Central). Nada é
  fabricado; metadados do catálogo são configuração.
- Esta versão **não substitui** a entrega principal em AWS/Docker exigida pela
  disciplina — é um complemento de publicação rápida.
