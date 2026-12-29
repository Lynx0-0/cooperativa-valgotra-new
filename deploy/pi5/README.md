# Sito su Vercel, Supabase sul Raspberry Pi 5

```
Visitatore ──> www.coopvalgotra.it  (Vercel: sito Next.js)
     │                 │
     └──── HTTPS ──────┴──> api.coopvalgotra.it ─> Apache ─> gateway :8088 ─┬─> auth  Supabase Auth (login)
                                                                          └─> rest  Supabase API ─> db Postgres
```

Apache è lo stesso di Nextcloud, che non viene modificato. Postgres non è raggiungibile da Internet.
Ci sono solo i componenti di Supabase usati dal sito, su Postgres ufficiale, perché l'immagine `supabase/postgres`
può non partire con il kernel a pagine da 16K del Pi 5.

Se il Raspberry o la connessione si fermano, le pagine restano visibili ma prodotti, lavori, moduli, ordini e login no.

## 1. Requisiti

- Debian o Raspberry Pi OS **a 64 bit** (`uname -m` deve rispondere `aarch64`), meglio su SSD che su microSD
- Docker con il plugin `compose`: <https://docs.docker.com/engine/install/debian/>
- nel pannello DNS di Aruba, un nuovo record CNAME: nome `api`, valore `prismacloud.duckdns.org`.
  Segue da solo l'IP di casa. Non modificare gli altri record: `www` è già su Vercel e `MX` è la posta

## 2. Raspberry

```bash
git clone https://github.com/Lynx0-0/cooperativa-valgotra-new.git
cd cooperativa-valgotra-new/deploy/pi5
./script/installa.sh https://www.coopvalgotra.it https://api.coopvalgotra.it
sudo apt install certbot python3-certbot-apache
sudo ./script/configura-apache.sh api.coopvalgotra.it
./script/crea-admin.sh
```

Se il ramo con queste modifiche non è ancora in `main`, aggiungi `-b nome-del-ramo` a `git clone`.

`installa.sh` crea due file segreti: `.env`, che resta sul Raspberry, e `vercel.env`, da importare in Vercel.

Verifica da un'altra rete, per esempio dal telefono con i dati mobili:

- `https://api.coopvalgotra.it/auth/v1/health` deve rispondere con nome e versione
- `https://api.coopvalgotra.it/auth/v1/admin/users` deve dare errore 404

`configura-apache.sh` crea solo `/etc/apache2/sites-available/valgotra.conf` e controlla la configurazione prima di
ricaricare Apache. Per annullare: `sudo a2dissite valgotra valgotra-le-ssl && sudo systemctl reload apache2`.

L'informativa privacy dichiara che i registri del server durano al massimo 14 giorni: lo script avvisa se
`/etc/logrotate.d/apache2` è impostato diversamente.

## 3. Vercel

Il sito è già online su Vercel, che ripubblica a ogni push su `main`. Perciò **prima** le variabili, **poi** `main`.

1. Apri il progetto esistente, *Settings > Environment Variables*, e per *Production* inserisci il contenuto di
   `vercel.env`, compilando prima le righe `SMTP_`. Sostituisci i vecchi valori `NEXT_PUBLIC_SUPABASE_*`.
   Segna come *Sensitive* `SITO_SERVER_KEY` e `SMTP_PASS`.
2. In *Settings > Domains* controlla che ci sia anche `coopvalgotra.it` senza `www`, con reindirizzamento a
   `www.coopvalgotra.it`.
3. Unisci il ramo in `main`: Vercel pubblica la nuova versione. Se qualcosa non va, *Instant Rollback* riporta la
   versione precedente.
4. Cancella `vercel.env` dal Raspberry dopo averne messo una copia in un gestore di password.

- L'indirizzo del sito deve essere identico a `SITE_URL` in `.env`: il login è accettato solo da lì.
- Dopo ogni modifica alle variabili serve un nuovo *Redeploy*.
- Le anteprime dei rami usano lo stesso database: per evitarlo assegna le variabili solo a *Production*
  (senza variabili le anteprime non vengono costruite).
- Senza email gli ordini online restano chiusi, perché la conferma scritta è obbligatoria. Con Gmail serve una
  "password per le app".
- Le foto possono arrivare solo dal sito o da `IMMAGINI_ORIGIN` (il tuo Nextcloud).

## 4. Backup

`crontab -e` sul Raspberry, poi:

```
30 3 * * * BACKUP_DIR=/mnt/disco-esterno/valgotra /percorso/cooperativa-valgotra-new/deploy/pi5/script/backup.sh
```

Lo stesso script elimina i dati oltre i termini dell'informativa, quindi **va attivato**. I backup contengono dati
personali: tienili su un disco protetto e copia a parte anche il file `.env`.

Ripristino (sovrascrive il database attuale):

```bash
docker compose stop rest auth
docker compose exec -T db pg_restore -U postgres -d postgres --clean --if-exists < backup/FILE.dump
docker compose up -d
```

## 5. Uso quotidiano

| Cosa | Comando |
|---|---|
| Aggiornare il sito | si aggiorna da solo a ogni push su `main` |
| Vedere gli errori del database | `docker compose logs --tail 100 gateway auth rest db` |
| Aggiornare le immagini | `docker compose pull && docker compose up -d` |
| Aprire il pannello Supabase | `docker compose --profile studio up -d` |
| Chiudere il pannello | `docker compose --profile studio stop studio meta` |

Il pannello non ha password, perciò risponde solo sul Raspberry. Dal tuo PC: `ssh -L 3001:localhost:3001 utente@raspberry`,
poi apri <http://localhost:3001>.

I file in `db/` vengono eseguiti solo al primo avvio con database vuoto. **Non** usare `docker compose down -v`: elimina i dati.
