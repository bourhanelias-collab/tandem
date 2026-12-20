-- PAS À PAS — synchro entre les deux téléphones + rappels (notifications)
-- Même principe que TANDEM : la table n'est pas lisible directement,
-- on passe par des fonctions qui exigent le « code famille ».

create table if not exists public.pasapas_members (
  family     text not null check (char_length(family) between 6 and 40),
  person     text not null check (person in ('alaoui', 'maria')),
  data       jsonb not null default '{}'::jsonb,
  reminders  jsonb not null default '{}'::jsonb,
  tz         text not null default 'Europe/Brussels',
  sub        jsonb,                         -- abonnement Web Push du téléphone
  sent       jsonb not null default '{}'::jsonb, -- dernier envoi par type de rappel
  inbox      jsonb not null default '[]'::jsonb, -- encouragements reçus
  updated_at timestamptz not null default now(),
  primary key (family, person)
);
alter table public.pasapas_members enable row level security;

-- Clés privées (VAPID, clé de la tâche planifiée) : lisibles seulement par la fonction serveur
create table if not exists public.pasapas_secrets (name text primary key, value text not null);
alter table public.pasapas_secrets enable row level security;

create or replace function public.pasapas_save(p_family text, p_person text, p_data jsonb, p_reminders jsonb, p_tz text)
returns void language sql security definer set search_path = public as $$
  insert into pasapas_members (family, person, data, reminders, tz, updated_at)
  values (p_family, p_person, p_data, p_reminders, coalesce(p_tz, 'Europe/Brussels'), now())
  on conflict (family, person) do update
    set data = excluded.data, reminders = excluded.reminders, tz = excluded.tz, updated_at = now();
$$;

create or replace function public.pasapas_subscribe(p_family text, p_person text, p_sub jsonb)
returns void language sql security definer set search_path = public as $$
  insert into pasapas_members (family, person, sub) values (p_family, p_person, p_sub)
  on conflict (family, person) do update set sub = excluded.sub;
$$;

create or replace function public.pasapas_load(p_family text)
returns table (person text, data jsonb, inbox jsonb, updated_at timestamptz)
language sql security definer set search_path = public as $$
  select person, data, inbox, updated_at from pasapas_members where family = p_family;
$$;

revoke all on function public.pasapas_save(text, text, jsonb, jsonb, text) from public;
revoke all on function public.pasapas_subscribe(text, text, jsonb) from public;
revoke all on function public.pasapas_load(text) from public;
grant execute on function public.pasapas_save(text, text, jsonb, jsonb, text) to anon;
grant execute on function public.pasapas_subscribe(text, text, jsonb) to anon;
grant execute on function public.pasapas_load(text) to anon;

-- Tâche planifiée : toutes les 5 minutes, la fonction « pasapas-push » envoie les rappels dus.
-- (la clé « cron » est stockée dans pasapas_secrets ; voir README)
create extension if not exists pg_cron;
create extension if not exists pg_net;
