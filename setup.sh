#!/usr/bin/env bash
# =============================================================================
# setup.sh — Sobe o projeto macro_trabalho_nuvem DO ZERO numa EC2 Amazon Linux 2023.
#
# O que faz (idempotente — pode rodar de novo com segurança):
#   1. Instala Docker + plugins (compose, buildx >= 0.17) se faltarem
#   2. Clona/atualiza o repositório (git reset --hard: a EC2 espelha o repo)
#   3. Cria .env (de .env.example ou de valores padrão)
#   4. Garante frontend/nginx.conf na versão HTTPS (restaura, se ficou HTTP de versões antigas)
#   5. docker compose build  ->  up -d  ->  ETL (só se o banco estiver vazio)
#   6. (best-effort) abre 80/443 e fecha a 8000 no Security Group (acesso externo só via HTTPS)
#   7. Verifica saúde (via HTTPS) e imprime a URL de acesso
#
# Uso:            bash setup.sh
# Recarregar ETL: FORCE_ETL=1 bash setup.sh
# Pré-requisito p/ acesso externo: o Security Group deve liberar 80 e 443 (o script
#   tenta abrir sozinho se a instância tiver um instance profile com permissão de EC2).
# TLS: o Nginx termina HTTPS com um certificado AUTOASSINADO gerado no build da imagem
#   (ver frontend/Dockerfile). O navegador mostra um aviso de "conexão não privada" —
#   é esperado no Learner Lab (sem domínio próprio); basta prosseguir.
# =============================================================================
set -uo pipefail

REPO_URL="${REPO_URL:-https://github.com/Pedro-viniicius/macro_trabalho_nuvem.git}"
PROJECT_DIR="${PROJECT_DIR:-$HOME/macro_trabalho_nuvem}"
CLI_PLUGINS="/usr/libexec/docker/cli-plugins"

log(){ printf '\n\033[1;36m==> %s\033[0m\n' "$*"; }
err(){ printf '\n\033[1;31m[ERRO] %s\033[0m\n' "$*" >&2; }
die(){ err "$*"; exit 1; }

# --------------------------------------------------------------------------- 1
log "1/7 Docker + plugins"
if ! command -v git >/dev/null 2>&1; then sudo dnf install -y git; fi
if ! command -v docker >/dev/null 2>&1; then
  log "Instalando Docker..."
  sudo dnf install -y docker || die "falha ao instalar docker"
fi
sudo systemctl enable --now docker || die "falha ao iniciar docker"
sudo usermod -aG docker "$USER" 2>/dev/null || true   # vale a partir do próximo login
DOCKER="sudo docker"                                   # nesta sessão, usamos sudo

sudo mkdir -p "$CLI_PLUGINS"

# compose (plugin) — AL2023 nem sempre traz
if ! $DOCKER compose version >/dev/null 2>&1; then
  log "Instalando docker compose plugin..."
  sudo curl -fsSL -o "$CLI_PLUGINS/docker-compose" \
    "https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64" \
    && sudo chmod +x "$CLI_PLUGINS/docker-compose"
fi

# buildx >= 0.17 (o compose build exige)
BX_VER="$($DOCKER buildx version 2>/dev/null | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | head -1 || true)"
BX_MAJOR="${BX_VER%%.*}"; BX_MINOR="$(printf '%s' "$BX_VER" | cut -d. -f2)"
if [ -z "$BX_VER" ] || { [ "${BX_MAJOR:-0}" -eq 0 ] && [ "${BX_MINOR:-0}" -lt 17 ]; }; then
  log "Atualizando buildx (atual: ${BX_VER:-nenhum})..."
  LATEST="$(curl -fsSL https://api.github.com/repos/docker/buildx/releases/latest 2>/dev/null \
            | grep -oE '"tag_name":[[:space:]]*"v[0-9.]+"' | grep -oE 'v[0-9.]+' | head -1)"
  if [ -n "$LATEST" ] && curl -fsSL -o /tmp/docker-buildx \
        "https://github.com/docker/buildx/releases/download/${LATEST}/buildx-${LATEST}.linux-amd64"; then
    chmod +x /tmp/docker-buildx && sudo mv /tmp/docker-buildx "$CLI_PLUGINS/docker-buildx"
    log "buildx -> $($DOCKER buildx version 2>&1 | head -1)"
  else
    err "não consegui atualizar o buildx; o build pode falhar."
  fi
fi

# --------------------------------------------------------------------------- 2
log "2/7 Repositório em $PROJECT_DIR"
if [ ! -f "$PROJECT_DIR/docker-compose.yml" ]; then
  git clone "$REPO_URL" "$PROJECT_DIR" || die "falha ao clonar $REPO_URL"
fi
cd "$PROJECT_DIR" || die "não encontrei $PROJECT_DIR"

# Espelha exatamente o repositório: descarta ajustes locais antigos (ex.: o nginx.conf
# que versões anteriores reescreviam para HTTP na própria EC2). .env é gitignored e os
# dados do ETL vivem num volume Docker, então nada disso é afetado.
if [ -d .git ]; then
  BR="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo main)"
  git fetch origin -q || err "git fetch falhou (seguindo com a cópia atual)"
  git reset --hard "origin/$BR" -q 2>/dev/null || git pull -q --ff-only || true
  log "repo em $(git rev-parse --short HEAD 2>/dev/null || echo '?') (branch $BR)"
fi

# --------------------------------------------------------------------------- 3
log "3/7 .env"
if [ ! -f .env ]; then
  if [ -f .env.example ]; then cp .env.example .env; else
    cat > .env <<'ENVEOF'
POSTGRES_USER=macro
POSTGRES_PASSWORD=macro
POSTGRES_DB=macro
DATABASE_URL=postgresql+psycopg://macro:macro@db:5432/macro
BCB_API_BASE=https://api.bcb.gov.br/dados/serie
ETL_START_DATE=01/01/2000
TZ=America/Sao_Paulo
ENVEOF
  fi
  log ".env criado"
else
  log ".env já existe (mantido)"
fi

# --------------------------------------------------------------------------- 4
log "4/7 frontend/nginx.conf (HTTPS:443)"
# O reset --hard do passo 2 já deve ter trazido a versão HTTPS do repositório.
# Este passo é só uma rede de segurança: se por algum motivo o arquivo ficou sem
# a porta 443 (ex.: uma versão antiga do próprio setup.sh que rebaixava para HTTP),
# restauramos a partir do git. Remove também um .bak-https órfão de antes.
rm -f frontend/nginx.conf.bak-https 2>/dev/null || true
if ! grep -q 'listen 443' frontend/nginx.conf 2>/dev/null; then
  if [ -d .git ] && git checkout -- frontend/nginx.conf 2>/dev/null && grep -q 'listen 443' frontend/nginx.conf; then
    log "nginx.conf HTTPS restaurado do git"
  else
    err "frontend/nginx.conf não está na versão HTTPS e não consegui restaurar do git"
  fi
else
  log "nginx.conf já está na versão HTTPS (ok)"
fi

# --------------------------------------------------------------------------- 5
log "5/7 build + up + ETL"
$DOCKER compose build || die "docker compose build falhou"
$DOCKER compose up -d  || die "docker compose up falhou"

log "Aguardando db + backend ficarem healthy..."
for i in $(seq 1 40); do
  DBH="$($DOCKER inspect -f '{{.State.Health.Status}}' macro-db 2>/dev/null || true)"
  BEH="$($DOCKER inspect -f '{{.State.Health.Status}}' macro-backend 2>/dev/null || true)"
  [ "$DBH" = "healthy" ] && [ "$BEH" = "healthy" ] && { log "db+backend healthy"; break; }
  sleep 5
done

COUNT="$($DOCKER compose exec -T db psql -U macro -d macro -tAc \
        'SELECT count(*) FROM indicator_values;' 2>/dev/null | tr -d '[:space:]' || true)"
if [ "${COUNT:-0}" != "0" ] && [ -n "${COUNT:-}" ] && [ "${FORCE_ETL:-0}" != "1" ]; then
  log "ETL: banco já tem ${COUNT} registros — pulando (use FORCE_ETL=1 para recarregar)"
else
  log "ETL: carga inicial (pode levar alguns minutos)..."
  $DOCKER compose run --rm etl || err "ETL retornou erro (verifique os logs)"
fi

# --------------------------------------------------------------------------- 6
log "6/7 Security Group (best-effort — precisa de AWS CLI com credenciais)"
if command -v aws >/dev/null 2>&1 && aws sts get-caller-identity >/dev/null 2>&1; then
  TOKEN="$(curl -s -X PUT 'http://169.254.169.254/latest/api/token' -H 'X-aws-ec2-metadata-token-ttl-seconds: 60' || true)"
  IID="$(curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/instance-id || true)"
  REGION="$(curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/placement/region || true)"
  if [ -n "$IID" ] && [ -n "$REGION" ]; then
    SG="$(aws ec2 describe-instances --instance-ids "$IID" --region "$REGION" \
          --query 'Reservations[].Instances[].SecurityGroups[0].GroupId' --output text 2>/dev/null || true)"
    for p in 80 443; do
      aws ec2 authorize-security-group-ingress --group-id "$SG" --protocol tcp --port "$p" \
        --cidr 0.0.0.0/0 --region "$REGION" >/dev/null 2>&1 \
        && log "porta $p aberta no SG $SG" || log "porta $p já estava aberta (ou sem permissão)"
    done
    # Fecha a 8000 caso um deploy antigo a tenha aberto: o backend NÃO é exposto
    # à internet — o acesso externo à API/Swagger é só via Nginx/HTTPS (443).
    if aws ec2 revoke-security-group-ingress --group-id "$SG" --protocol tcp --port 8000 \
        --cidr 0.0.0.0/0 --region "$REGION" >/dev/null 2>&1; then
      log "porta 8000 REMOVIDA do SG $SG (backend acessível só via HTTPS)"
    else
      log "porta 8000 já estava fechada no SG (ok)"
    fi
  fi
else
  err "sem AWS CLI/credenciais: abra manualmente só 80 e 443 no Security Group (0.0.0.0/0). NÃO abra a 8000 — o backend é acessível apenas via Nginx/HTTPS."
fi

# --------------------------------------------------------------------------- 7
log "7/7 Verificação"
$DOCKER compose ps
# -k: aceita o certificado autoassinado. HTTPS deve responder 200; a porta 80 agora
# redireciona (301) para HTTPS — por isso a verificação principal é na 443.
FE="$(curl -sk -o /dev/null -w '%{http_code}' https://localhost/ || true)"
RDR="$(curl -s -o /dev/null -w '%{http_code}' http://localhost/ || true)"
HE="$(curl -sk https://localhost/health || true)"
TOKEN="$(curl -s -X PUT 'http://169.254.169.254/latest/api/token' -H 'X-aws-ec2-metadata-token-ttl-seconds: 60' || true)"
PUB_IP="$(curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/public-ipv4 || true)"
echo
log "RESULTADO"
echo "  frontend https://localhost/ -> HTTP ${FE:-?}"
echo "  http://localhost/ (redir)   -> HTTP ${RDR:-?} (esperado 301 -> HTTPS)"
echo "  health   /health (via TLS)  -> ${HE:-sem resposta}"
echo
if [ "${FE:-}" = "200" ]; then
  echo -e "  \033[1;32mNo ar!\033[0m  Painel:  https://${PUB_IP:-<IP-PUBLICO>}/"
  echo    "          Swagger: https://${PUB_IP:-<IP-PUBLICO>}/docs"
  echo    "  (o navegador avisará sobre o certificado autoassinado — prossiga com segurança)"
else
  err "frontend não respondeu 200 em HTTPS — verifique 'sudo docker compose logs frontend'."
fi
