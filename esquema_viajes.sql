-- ============================================================
-- Fase 0: tablas base del planificador de viajes
-- Ejecutar en Supabase → SQL Editor, ANTES que los demás scripts
-- (después va supabase_auth_rls.sql, que agrega user_id y RLS).
-- Se puede correr más de una vez: si una tabla ya existe, no la toca.
-- ============================================================

-- ---------- Categorías (compartidas, con color) ----------
create table if not exists categorias (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  color text
);

-- ---------- Viajes ----------
create table if not exists viajes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  fecha_inicio date not null,
  fecha_fin date not null,
  check (fecha_fin >= fecha_inicio)
);

-- ---------- Días de cada viaje ----------
create table if not exists dias (
  id uuid primary key default gen_random_uuid(),
  viaje_id uuid not null references viajes(id) on delete cascade,
  fecha date not null,
  titulo text,
  unique (viaje_id, fecha)
);

-- ---------- Actividades (eventos) de cada día ----------
create table if not exists eventos (
  id uuid primary key default gen_random_uuid(),
  dia_id uuid not null references dias(id) on delete cascade,
  titulo text not null,
  ubicacion text,
  hora_inicio time,
  hora_fin time,
  categoria_id uuid references categorias(id) on delete set null
);

-- ---------- Checklist de cada viaje ----------
create table if not exists checklist_items (
  id uuid primary key default gen_random_uuid(),
  viaje_id uuid not null references viajes(id) on delete cascade,
  descripcion text not null,
  completado boolean not null default false
);

-- Índices para que las búsquedas por viaje/día sean rápidas
create index if not exists dias_viaje_id_idx on dias (viaje_id);
create index if not exists eventos_dia_id_idx on eventos (dia_id);
create index if not exists checklist_items_viaje_id_idx on checklist_items (viaje_id);
