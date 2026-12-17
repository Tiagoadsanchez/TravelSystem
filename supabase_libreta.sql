-- ============================================================
-- Fase 5: el día a día (notas, lugares, contactos, listas, recordatorios)
-- Ejecutar en Supabase → SQL Editor (se puede correr más de una vez)
-- ============================================================
-- Todo es por usuario (user_id + RLS). Los vínculos a un viaje son opcionales:
-- si borrás el viaje, la nota/lugar/lista/recordatorio queda suelto.

-- ---------- Lugares ----------
create table if not exists lugares (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nombre text not null,
  tipo text not null default 'otro',
  direccion text,
  ciudad text,
  link text,
  telefono text,
  estado text not null default 'quiero_ir' check (estado in ('quiero_ir', 'fui', 'favorito')),
  puntaje smallint check (puntaje between 1 and 5),
  notas text,
  viaje_id uuid references viajes(id) on delete set null,
  creado_en timestamptz not null default now()
);

-- ---------- Notas ----------
create table if not exists notas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  titulo text not null,
  contenido text,
  etiquetas text[] not null default '{}',
  fijada boolean not null default false,
  viaje_id uuid references viajes(id) on delete set null,
  lugar_id uuid references lugares(id) on delete set null,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

-- ---------- Contactos ----------
create table if not exists contactos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nombre text not null,
  relacion text,
  telefono text,
  email text,
  direccion text,
  cumpleanos date,
  notas text,
  creado_en timestamptz not null default now()
);

-- ---------- Listas ----------
create table if not exists listas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nombre text not null,
  viaje_id uuid references viajes(id) on delete set null,
  creado_en timestamptz not null default now()
);

create table if not exists lista_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lista_id uuid not null references listas(id) on delete cascade,
  descripcion text not null,
  completado boolean not null default false,
  creado_en timestamptz not null default now()
);

-- ---------- Recordatorios ----------
create table if not exists recordatorios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  titulo text not null,
  fecha date not null default current_date,
  hora time,
  notas text,
  completado boolean not null default false,
  viaje_id uuid references viajes(id) on delete set null,
  creado_en timestamptz not null default now()
);

-- ---------- Permisos y RLS ----------
grant select, insert, update, delete on table
  public.lugares, public.notas, public.contactos, public.listas, public.lista_items, public.recordatorios
  to authenticated;

alter table lugares enable row level security;
alter table notas enable row level security;
alter table contactos enable row level security;
alter table listas enable row level security;
alter table lista_items enable row level security;
alter table recordatorios enable row level security;

-- Borramos y recreamos las políticas para que el script se pueda correr de nuevo.
do $$
declare t text;
begin
  foreach t in array array['lugares', 'notas', 'contactos', 'listas', 'lista_items', 'recordatorios'] loop
    execute format('drop policy if exists "%1$s_select_propios" on %1$I', t);
    execute format('drop policy if exists "%1$s_insert_propios" on %1$I', t);
    execute format('drop policy if exists "%1$s_update_propios" on %1$I', t);
    execute format('drop policy if exists "%1$s_delete_propios" on %1$I', t);
    execute format('create policy "%1$s_select_propios" on %1$I for select using (auth.uid() = user_id)', t);
    execute format('create policy "%1$s_delete_propios" on %1$I for delete using (auth.uid() = user_id)', t);
  end loop;
end $$;

-- Al crear o editar, además de ser tuyo, lo que vinculás (viaje, lugar, lista) también tiene que ser tuyo.
create policy "lugares_insert_propios" on lugares for insert with check (
  auth.uid() = user_id
  and (viaje_id is null or exists (select 1 from viajes where viajes.id = lugares.viaje_id and viajes.user_id = auth.uid()))
);
create policy "lugares_update_propios" on lugares for update using (auth.uid() = user_id) with check (
  auth.uid() = user_id
  and (viaje_id is null or exists (select 1 from viajes where viajes.id = lugares.viaje_id and viajes.user_id = auth.uid()))
);

create policy "notas_insert_propios" on notas for insert with check (
  auth.uid() = user_id
  and (viaje_id is null or exists (select 1 from viajes where viajes.id = notas.viaje_id and viajes.user_id = auth.uid()))
  and (lugar_id is null or exists (select 1 from lugares where lugares.id = notas.lugar_id and lugares.user_id = auth.uid()))
);
create policy "notas_update_propios" on notas for update using (auth.uid() = user_id) with check (
  auth.uid() = user_id
  and (viaje_id is null or exists (select 1 from viajes where viajes.id = notas.viaje_id and viajes.user_id = auth.uid()))
  and (lugar_id is null or exists (select 1 from lugares where lugares.id = notas.lugar_id and lugares.user_id = auth.uid()))
);

create policy "contactos_insert_propios" on contactos for insert with check (auth.uid() = user_id);
create policy "contactos_update_propios" on contactos for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "listas_insert_propios" on listas for insert with check (
  auth.uid() = user_id
  and (viaje_id is null or exists (select 1 from viajes where viajes.id = listas.viaje_id and viajes.user_id = auth.uid()))
);
create policy "listas_update_propios" on listas for update using (auth.uid() = user_id) with check (
  auth.uid() = user_id
  and (viaje_id is null or exists (select 1 from viajes where viajes.id = listas.viaje_id and viajes.user_id = auth.uid()))
);

create policy "lista_items_insert_propios" on lista_items for insert with check (
  auth.uid() = user_id
  and exists (select 1 from listas where listas.id = lista_items.lista_id and listas.user_id = auth.uid())
);
create policy "lista_items_update_propios" on lista_items for update using (auth.uid() = user_id) with check (
  auth.uid() = user_id
  and exists (select 1 from listas where listas.id = lista_items.lista_id and listas.user_id = auth.uid())
);

create policy "recordatorios_insert_propios" on recordatorios for insert with check (
  auth.uid() = user_id
  and (viaje_id is null or exists (select 1 from viajes where viajes.id = recordatorios.viaje_id and viajes.user_id = auth.uid()))
);
create policy "recordatorios_update_propios" on recordatorios for update using (auth.uid() = user_id) with check (
  auth.uid() = user_id
  and (viaje_id is null or exists (select 1 from viajes where viajes.id = recordatorios.viaje_id and viajes.user_id = auth.uid()))
);
