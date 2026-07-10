# ---- Etapa 1: build do React com Vite ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build

# ---- Etapa 2: servidor Nginx com os arquivos estáticos + TLS (HTTPS) ----
FROM nginx:1.27-alpine

# Certificado autoassinado gerado no próprio build da imagem.
# Motivo: o Learner Lab não tem domínio próprio (o IP público é efêmero), então
# não dá para emitir um certificado de CA pública (Let's Encrypt exige um domínio).
# O navegador exibirá um aviso "conexão não privada" — basta prosseguir; a
# comunicação navegador ⇄ EC2 já viaja criptografada (TLS 1.2/1.3).
RUN apk add --no-cache openssl \
 && mkdir -p /etc/nginx/certs \
 && openssl req -x509 -nodes -newkey rsa:2048 -days 825 \
      -keyout /etc/nginx/certs/selfsigned.key \
      -out    /etc/nginx/certs/selfsigned.crt \
      -subj   "/C=BR/ST=MG/L=Lavras/O=MacroFinancasBCB/CN=macro-financas" \
      -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80 443
CMD ["nginx", "-g", "daemon off;"]
