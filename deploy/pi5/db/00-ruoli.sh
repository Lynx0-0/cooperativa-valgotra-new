#!/bin/bash
# Ruoli usati dai servizi Supabase. Eseguito solo al primo avvio del database.
set -euo pipefail
psql -v ON_ERROR_STOP=1 -v pw="$POSTGRES_PASSWORD" --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;
-- Usato solo dal server del sito, per ordini e recessi: nessun accesso alle tabelle.
create role sito_server nologin noinherit;

create role authenticator login noinherit password :'pw';
grant anon, authenticated, service_role, sito_server to authenticator;

create role supabase_auth_admin login noinherit createrole password :'pw';
create schema auth authorization supabase_auth_admin;
alter role supabase_auth_admin set search_path = auth;
grant create on database postgres to supabase_auth_admin;
SQL
