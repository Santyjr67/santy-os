-- =============================================================================
-- SANTY OS — Esquema de base de datos para Supabase (PostgreSQL)
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase.
-- =============================================================================

-- Tabla principal de sincronización de estado JSON (rápida y compatible offline-first)
create table if not exists public.santy_state (
  user_key text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

-- Habilitar Row Level Security (RLS)
alter table public.santy_state enable row level security;

-- NOTA DE PRODUCCIÓN:
-- Si usas autenticación con Supabase Auth, cambia estas políticas a:
--   using (auth.uid()::text = user_key) with check (auth.uid()::text = user_key)
-- Para uso personal rápido con clave secreta única (passphrase):
create policy "Permitir lectura por user_key"
  on public.santy_state
  for select
  using (true);

create policy "Permitir inserción/actualización por user_key"
  on public.santy_state
  for insert
  with check (true);

create policy "Permitir actualización por user_key"
  on public.santy_state
  for update
  using (true);

-- Función automática para updated_at
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_updated_at on public.santy_state;
create trigger set_updated_at
  before update on public.santy_state
  for each row
  execute function public.handle_updated_at();

-- Tablas normalizadas opcionales para consultas analíticas avanzadas en el futuro:
create table if not exists public.trainings (
  id text primary key,
  user_key text not null default 'santy-main',
  date text not null,
  title text not null,
  focus text not null,
  duration_min integer not null,
  intensity integer not null check (intensity between 1 and 10),
  location text not null default 'Cancha',
  drills text[] default '{}',
  notes text default '',
  completed boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id text primary key,
  user_key text not null default 'santy-main',
  title text not null,
  category text not null check (category in ('futbol', 'escuela', 'personal')),
  priority text not null check (priority in ('alta', 'media', 'baja')),
  due_date text not null,
  due_time text,
  subject_id text,
  completed boolean not null default false,
  notes text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id text primary key,
  user_key text not null default 'santy-main',
  title text not null,
  category text not null check (category in ('futbol', 'escuela', 'personal')),
  date text not null,
  start_time text not null,
  end_time text,
  location text default '',
  notes text default '',
  created_at timestamptz not null default now()
);
