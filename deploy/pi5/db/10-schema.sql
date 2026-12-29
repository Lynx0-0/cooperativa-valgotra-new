-- Schema del sito Cooperativa Valgotra.
-- Regola generale: il pubblico legge solo prodotti e lavori; i dati personali
-- si inseriscono tramite funzioni e li legge solo un amministratore.

revoke all on schema public from public;
grant usage on schema public to anon, authenticated, service_role, sito_server;
alter default privileges in schema public revoke execute on functions from public;
alter default privileges revoke execute on functions from public;

create schema private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- Amministratori: user_id corrisponde a auth.users.id
create table private.admins (
  user_id uuid primary key,
  created_at timestamptz not null default now()
);

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from private.admins
    where user_id = nullif(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub', '')::uuid
  );
$$;
grant execute on function private.is_admin() to authenticated;

create function public.sono_admin() returns boolean
language sql stable security definer set search_path = '' as $$ select private.is_admin(); $$;
grant execute on function public.sono_admin() to authenticated;

-- Tabelle ------------------------------------------------------------------

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  description text,
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  category text,
  in_stock boolean not null default true,
  featured boolean not null default false,
  -- Informazioni per il consumatore (Reg. UE 2023/988 e Codice del consumo)
  product_code text,
  manufacturer text,
  manufacturer_contact text,
  safety_info text,
  unit_price_text text,
  created_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  image_url text,
  gallery_images text[] not null default '{}',
  client text,
  category text,
  completion_date date,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.calls (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  surname text not null,
  phone text not null,
  email text,
  date date not null,
  time_slot text not null,
  notes text,
  status text not null default 'pending' check (status in ('pending','confirmed','completed','cancelled')),
  created_at timestamptz not null default now()
);
-- Impedisce due prenotazioni attive nella stessa fascia
create unique index calls_fascia_unica on public.calls (date, time_slot) where status <> 'cancelled';

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  read boolean not null default false,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 1001) unique,
  customer jsonb not null,
  items jsonb not null,
  total numeric(10,2) not null check (total >= 0),
  status text not null default 'pending' check (status in ('pending','confirmed','completed','cancelled')),
  terms_version text not null,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.withdrawals (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  order_number text not null,
  name text not null,
  email text not null,
  notes text,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

create function private.segna_consegna() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status = 'completed' and old.status <> 'completed' then new.completed_at := now(); end if;
  return new;
end $$;
create trigger ordini_consegna before update on public.orders
  for each row execute function private.segna_consegna();

-- Permessi -----------------------------------------------------------------

alter table private.admins enable row level security;
alter table public.products enable row level security;
alter table public.projects enable row level security;
alter table public.calls enable row level security;
alter table public.contact_messages enable row level security;
alter table public.orders enable row level security;
alter table public.withdrawals enable row level security;

grant select on public.products, public.projects to anon, authenticated;
grant insert, update, delete on public.products, public.projects to authenticated;
grant select, delete on public.calls, public.contact_messages to authenticated;
grant select on public.orders, public.withdrawals to authenticated;
grant update (status) on public.calls to authenticated;
grant update (read, archived) on public.contact_messages to authenticated;
grant update (status) on public.orders to authenticated;
grant update (handled) on public.withdrawals to authenticated;

create policy lettura_pubblica on public.products for select to anon, authenticated using (true);
create policy lettura_pubblica on public.projects for select to anon, authenticated using (true);

do $$
declare t text;
begin
  foreach t in array array['products','projects','calls','contact_messages','orders','withdrawals'] loop
    execute format(
      'create policy gestione_admin on public.%I for all to authenticated
       using ((select private.is_admin())) with check ((select private.is_admin()))', t);
  end loop;
end $$;

-- Funzioni pubbliche ---------------------------------------------------------

create function private.email_valida(e text) returns boolean
language sql immutable set search_path = '' as $$
  select e is not null and char_length(e) <= 254 and e ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$';
$$;

create function public.fasce_occupate(giorno date) returns setof text
language sql stable security definer set search_path = '' as $$
  select time_slot from public.calls where date = giorno and status <> 'cancelled';
$$;

create function public.prenota_chiamata(
  p_name text, p_surname text, p_phone text, p_date date, p_time_slot text,
  p_email text default null, p_notes text default null
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(char_length(trim(p_name)), 0) not between 1 and 100
     or coalesce(char_length(trim(p_surname)), 0) not between 1 and 100
     or coalesce(char_length(trim(p_phone)), 0) not between 5 and 30
     or char_length(coalesce(p_notes, '')) > 1000
     or (nullif(p_email, '') is not null and not private.email_valida(p_email)) then
    raise exception 'Dati non validi' using errcode = '22023';
  end if;
  if p_date is null or p_date <= (now() at time zone 'Europe/Rome')::date
     or p_date > (now() at time zone 'Europe/Rome')::date + 180
     or extract(isodow from p_date) > 5
     or p_time_slot is null or p_time_slot not in ('09:00 - 10:00','10:00 - 11:00','11:00 - 12:00',
                            '14:00 - 15:00','15:00 - 16:00','16:00 - 17:00') then
    raise exception 'Data o fascia oraria non valida' using errcode = '22023';
  end if;
  if (select count(*) from public.calls where created_at > now() - interval '10 minutes') >= 20 then
    raise exception 'Troppe richieste, riprova più tardi' using errcode = '54000';
  end if;
  insert into public.calls (name, surname, phone, email, date, time_slot, notes)
  values (trim(p_name), trim(p_surname), trim(p_phone), nullif(trim(p_email), ''), p_date, p_time_slot, nullif(trim(p_notes), ''));
end $$;

create function public.invia_messaggio(
  p_name text, p_email text, p_message text, p_phone text default null, p_subject text default null
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(char_length(trim(p_name)), 0) not between 1 and 200
     or not private.email_valida(p_email)
     or coalesce(char_length(trim(p_message)), 0) not between 1 and 5000
     or char_length(coalesce(p_phone, '')) > 30
     or char_length(coalesce(p_subject, '')) > 200 then
    raise exception 'Dati non validi' using errcode = '22023';
  end if;
  if (select count(*) from public.contact_messages where created_at > now() - interval '10 minutes') >= 20 then
    raise exception 'Troppe richieste, riprova più tardi' using errcode = '54000';
  end if;
  insert into public.contact_messages (name, email, phone, subject, message)
  values (trim(p_name), trim(p_email), nullif(trim(p_phone), ''), nullif(trim(p_subject), ''), trim(p_message));
end $$;

-- I prezzi vengono letti dal database: quelli inviati dal browser non contano.
create function public.crea_ordine(p_customer jsonb, p_items jsonb, p_terms_version text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  righe jsonb;
  n_righe int;
  ordine public.orders;
begin
  if p_customer is null
     or coalesce(char_length(trim(p_customer ->> 'name')), 0) not between 1 and 100
     or coalesce(char_length(trim(p_customer ->> 'surname')), 0) not between 1 and 100
     or coalesce(char_length(trim(p_customer ->> 'phone')), 0) not between 5 and 30
     or not private.email_valida(p_customer ->> 'email')
     or char_length(coalesce(p_customer ->> 'notes', '')) > 1000
     or coalesce(p_terms_version, '') = ''
     or p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'Dati dell''ordine non validi' using errcode = '22023';
  end if;
  if (select count(*) from public.orders where created_at > now() - interval '10 minutes') >= 20 then
    raise exception 'Troppe richieste, riprova più tardi' using errcode = '54000';
  end if;

  select jsonb_agg(jsonb_build_object(
           'product_id', p.id, 'product_name', p.name, 'quantity', r.quantity, 'price', p.price)),
         count(*)
    into righe, n_righe
    from jsonb_to_recordset(p_items) as r(product_id uuid, quantity int)
    join public.products p on p.id = r.product_id and p.in_stock
   where r.quantity between 1 and 999;

  if n_righe <> jsonb_array_length(p_items) then
    raise exception 'Uno o più prodotti non sono disponibili' using errcode = '22023';
  end if;

  insert into public.orders (customer, items, total, terms_version)
  values (
    jsonb_strip_nulls(jsonb_build_object(
      'name', trim(p_customer ->> 'name'), 'surname', trim(p_customer ->> 'surname'),
      'phone', trim(p_customer ->> 'phone'), 'email', trim(p_customer ->> 'email'),
      'notes', nullif(trim(p_customer ->> 'notes'), ''))),
    righe,
    (select sum((x ->> 'price')::numeric * (x ->> 'quantity')::int) from jsonb_array_elements(righe) x),
    p_terms_version)
  returning * into ordine;

  return jsonb_build_object('number', ordine.number, 'items', ordine.items,
                            'total', ordine.total, 'created_at', ordine.created_at);
end $$;

-- Registra sempre la dichiarazione, senza rivelare se l'ordine esiste.
create function public.registra_recesso(p_name text, p_email text, p_order_number text, p_notes text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  rec public.withdrawals;
  ordine uuid;
begin
  if coalesce(char_length(trim(p_name)), 0) not between 1 and 200
     or not private.email_valida(p_email)
     or coalesce(char_length(trim(p_order_number)), 0) not between 1 and 50
     or char_length(coalesce(p_notes, '')) > 2000 then
    raise exception 'Dati non validi' using errcode = '22023';
  end if;
  if (select count(*) from public.withdrawals where created_at > now() - interval '10 minutes') >= 60 then
    raise exception 'Troppe richieste, riprova più tardi' using errcode = '54000';
  end if;
  select id into ordine from public.orders
   where number::text = regexp_replace(p_order_number, '\D', '', 'g')
     and lower(customer ->> 'email') = lower(trim(p_email));
  insert into public.withdrawals (order_id, order_number, name, email, notes)
  values (ordine, trim(p_order_number), trim(p_name), trim(p_email), nullif(trim(p_notes), ''))
  returning * into rec;
  return jsonb_build_object('id', rec.id, 'created_at', rec.created_at);
end $$;

-- Diritti degli interessati (artt. 15, 17 e 20 GDPR) ---------------------------

create function public.privacy_esporta(p_email text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'Non autorizzato' using errcode = '42501'; end if;
  return jsonb_build_object(
    'messaggi', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.contact_messages t where lower(email) = lower(trim(p_email))),
    'chiamate', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.calls t where lower(email) = lower(trim(p_email))),
    'ordini',   (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.orders t where lower(customer ->> 'email') = lower(trim(p_email))),
    'recessi',  (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.withdrawals t where lower(email) = lower(trim(p_email))));
end $$;

-- Ordini e recessi restano: vanno conservati per obbligo di legge.
create function public.privacy_cancella(p_email text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare m int; c int;
begin
  if not private.is_admin() then raise exception 'Non autorizzato' using errcode = '42501'; end if;
  delete from public.contact_messages where lower(email) = lower(trim(p_email));
  get diagnostics m = row_count;
  delete from public.calls where lower(email) = lower(trim(p_email));
  get diagnostics c = row_count;
  return jsonb_build_object('messaggi', m, 'chiamate', c);
end $$;

-- Termini di conservazione: gli stessi dichiarati nell'informativa privacy.
create function private.pulizia_dati() returns void
language sql security definer set search_path = '' as $$
  delete from public.contact_messages where created_at < now() - interval '12 months';
  delete from public.calls where date < current_date - interval '6 months';
  delete from public.withdrawals where created_at < now() - interval '10 years';
  delete from public.orders where created_at < now() - interval '10 years';
$$;

-- Esecuzione: niente è pubblico se non elencato qui.
revoke execute on all functions in schema public, private from public;
grant execute on function public.fasce_occupate(date) to anon, authenticated;
grant execute on function public.prenota_chiamata(text,text,text,date,text,text,text) to anon, authenticated;
grant execute on function public.invia_messaggio(text,text,text,text,text) to anon, authenticated;
grant execute on function public.crea_ordine(jsonb,jsonb,text) to sito_server;
grant execute on function public.registra_recesso(text,text,text,text) to sito_server;
grant execute on function public.privacy_esporta(text), public.privacy_cancella(text) to authenticated;
