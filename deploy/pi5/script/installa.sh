#!/bin/bash
# Prima installazione: crea .env con chiavi casuali e avvia i servizi.
set -euo pipefail
cd "$(dirname "$0")/.."
command -v docker >/dev/null || { echo "Installa prima Docker (vedi README.md)"; exit 1; }
command -v openssl >/dev/null || { echo "Installa prima openssl"; exit 1; }

if [ -e .env ]; then
  echo ".env esiste già: mantengo le chiavi attuali."
else
  chiedi() { # nome variabile, valore già dato, domanda
    local v="$2"
    [ -n "$v" ] || read -rp "$3: " v
    v="${v%/}"
    [[ "$v" =~ ^https://[A-Za-z0-9.-]+$ ]] || { echo "Indirizzo non valido: deve essere come https://www.esempio.it"; exit 1; }
    printf -v "$1" '%s' "$v"
  }
  chiedi SITE_URL "${1:-}" "Indirizzo del sito su Vercel (es. https://www.esempio.it)"
  chiedi API_URL "${2:-}" "Indirizzo delle API sul Raspberry (es. https://api.esempio.it)"

  JWT_SECRET=$(openssl rand -hex 32)
  b64() { openssl base64 -A | tr '+/' '-_' | tr -d '='; }
  chiave() { # JWT del ruolo indicato, valido 10 anni
    local ora testa corpo
    ora=$(date +%s)
    testa=$(printf '{"alg":"HS256","typ":"JWT"}' | b64)
    corpo=$(printf '{"role":"%s","iss":"supabase","iat":%d,"exp":%d}' "$1" "$ora" $((ora + 315360000)) | b64)
    printf '%s.%s.%s' "$testa" "$corpo" "$(printf '%s.%s' "$testa" "$corpo" | openssl dgst -sha256 -hmac "$JWT_SECRET" -binary | b64)"
  }
  ANON_KEY=$(chiave anon)
  umask 077
  cat > .env <<FINE
SITE_URL=$SITE_URL
API_URL=$API_URL
BIND=127.0.0.1:8088

# Chiavi segrete: non pubblicarle e non cambiarle dopo il primo avvio
POSTGRES_PASSWORD=$(openssl rand -hex 24)
JWT_SECRET=$JWT_SECRET
ANON_KEY=$ANON_KEY
FINE
  cat > vercel.env <<FINE
NEXT_PUBLIC_SUPABASE_URL=$API_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=$ANON_KEY
SITO_SERVER_KEY=$(chiave sito_server)
SITE_URL=$SITE_URL
IMMAGINI_ORIGIN=https://prismacloud.duckdns.org
SMTP_HOST=
SMTP_PORT=465
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
EMAIL_NOTIFICHE=
FINE
  echo "Creati .env (per il Raspberry) e vercel.env (da importare in Vercel)"
fi
docker compose up -d
echo "Fatto. Ora crea l'amministratore: ./script/crea-admin.sh"
