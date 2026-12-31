#!/bin/bash
# Crea un amministratore del sito. La password non viene salvata né mostrata.
set -euo pipefail
cd "$(dirname "$0")/.."
command -v python3 >/dev/null || { echo "Installa prima python3"; exit 1; }
read -rp "Email: " EMAIL
[[ "$EMAIL" =~ ^[^@[:space:]]+@[^@[:space:]]+$ ]] || { echo "Email non valida"; exit 1; }
read -rsp "Password (almeno 12 caratteri): " PASSWORD; echo
[ ${#PASSWORD} -ge 12 ] || { echo "Password troppo corta"; exit 1; }
JWT_SECRET=$(grep '^JWT_SECRET=' .env | cut -d= -f2-)

ID=$(printf '%s\n%s\n%s' "$JWT_SECRET" "$EMAIL" "$PASSWORD" | python3 script/crea_utente.py)
docker compose exec -T db psql -qU postgres -v ON_ERROR_STOP=1 -v id="$ID" <<< "insert into private.admins (user_id) values (:'id');"
echo "Amministratore creato: $EMAIL"
