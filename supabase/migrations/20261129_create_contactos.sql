-- Esquema de la tabla de contactos (sin datos). Aplicado en el proyecto Supabase "consultoria-hsd" (eu-west-1).
create table public.contactos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nombre text not null check (char_length(btrim(nombre)) between 2 and 120),
  email text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  telefono text check (telefono is null or (char_length(telefono) <= 30 and telefono ~ '^[0-9+()\s.-]*$')),
  pais text not null check (char_length(btrim(pais)) between 2 and 60),
  mensaje text not null check (char_length(btrim(mensaje)) between 10 and 4000),
  consentimiento boolean not null check (consentimiento = true),
  politica_version text not null default '2026-11' check (char_length(politica_version) <= 20)
);

comment on table public.contactos is 'Solicitudes del formulario web. anon solo puede INSERT.';

alter table public.contactos enable row level security;
alter table public.contactos force row level security;

-- Quitar todos los privilegios por defecto
revoke all on table public.contactos from anon, authenticated, public;

-- anon: solo INSERT y solo en columnas de datos (no id ni created_at)
grant insert (nombre, email, telefono, pais, mensaje, consentimiento, politica_version)
  on public.contactos to anon;

create policy "anon_insert_contactos"
  on public.contactos
  for insert
  to anon
  with check (consentimiento = true);
-- Sin políticas SELECT/UPDATE/DELETE: quedan denegadas para anon y authenticated.
