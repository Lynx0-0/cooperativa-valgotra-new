#!/bin/bash
# Ogni notte: elimina i dati scaduti, salva il database e cancella le copie oltre 30 giorni.
set -euo pipefail
cd "$(dirname "$0")/.."
DIR="${BACKUP_DIR:-$PWD/backup}"
umask 077
mkdir -p "$DIR"
docker compose exec -T db psql -qU postgres -v ON_ERROR_STOP=1 -c 'select private.pulizia_dati()' >/dev/null
FILE="$DIR/valgotra-$(date +%F-%H%M).dump"
docker compose exec -T db pg_dump -U postgres -Fc postgres > "$FILE.tmp"
docker compose exec -T db pg_restore --list < "$FILE.tmp" >/dev/null
mv "$FILE.tmp" "$FILE"
find "$DIR" -maxdepth 1 -name 'valgotra-*.dump*' -mtime +29 -delete
echo "Backup creato: $FILE"
