#!/bin/bash
# Pubblica le API con Apache accanto a Nextcloud. Non modifica i file di Nextcloud.
# Uso: sudo ./script/configura-apache.sh api.tuodominio.it
set -euo pipefail
DOMINIO="${1:-}"
CONF=/etc/apache2/sites-available/valgotra.conf

[ "$(id -u)" = 0 ] || { echo "Esegui con sudo"; exit 1; }
[[ "$DOMINIO" =~ ^[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?(\.[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?)+$ ]] || { echo "Uso: sudo $0 api.tuodominio.it"; exit 1; }
command -v a2ensite >/dev/null || { echo "Apache non trovato"; exit 1; }
command -v certbot >/dev/null || { echo "Manca certbot: sudo apt install certbot python3-certbot-apache"; exit 1; }
curl -fsS -o /dev/null http://127.0.0.1:8088/auth/v1/health || { echo "Le API non rispondono sulla porta 8088: esegui prima ./script/installa.sh"; exit 1; }
getent ahosts "$DOMINIO" >/dev/null || { echo "$DOMINIO non punta a nessun indirizzo: configura prima il DNS"; exit 1; }
if apache2ctl -S 2>/dev/null | grep -qiF " $DOMINIO "; then echo "$DOMINIO è già usato da un sito di Apache"; exit 1; fi
[ ! -e "$CONF" ] || { echo "$CONF esiste già: non lo sovrascrivo"; exit 1; }
apache2ctl configtest || { echo "La configurazione attuale di Apache ha già un errore: non modifico nulla"; exit 1; }

cat > "$CONF" <<FINE
<VirtualHost *:80>
    ServerName $DOMINIO
    ProxyPreserveHost On
    ProxyPass /.well-known/acme-challenge/ !
    ProxyPass / http://127.0.0.1:8088/
    ProxyPassReverse / http://127.0.0.1:8088/
    ErrorLog \${APACHE_LOG_DIR}/valgotra_error.log
    CustomLog \${APACHE_LOG_DIR}/valgotra_access.log combined
</VirtualHost>
FINE
a2enmod -q proxy proxy_http
a2ensite -q valgotra
if ! apache2ctl configtest; then
  a2dissite -q valgotra
  rm -f "$CONF"
  echo "Configurazione non valida: annullata, Nextcloud non è stato toccato"
  exit 1
fi
systemctl reload apache2
certbot --apache --redirect -d "$DOMINIO"

GIORNI=$(awk '$1 == "rotate" { print $2; exit }' /etc/logrotate.d/apache2 2>/dev/null || true)
if [ "${GIORNI:-99}" -gt 14 ] || ! grep -qE '^\s*daily' /etc/logrotate.d/apache2 2>/dev/null; then
  echo "ATTENZIONE: in /etc/logrotate.d/apache2 imposta 'daily' e 'rotate 14', come dichiarato nell'informativa privacy"
fi
echo "Fatto. Verifica: curl https://$DOMINIO/auth/v1/health"
