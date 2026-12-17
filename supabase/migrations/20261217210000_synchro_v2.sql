-- Lot 5 : synchro v2. Une ligne par pièce, tenue, port (jour porté ou prévu) et réglage.
-- Plan et règles : docs/architecture/synchro.md. Rien n'est retiré ni modifié dans user_data.

-- Les quatre tables ont les mêmes colonnes.
--   id         : identifiant de l'élément dans l'app, en texte (pièce : piece.id).
--   list       : active, trash (corbeille) ou archive (pièces vendues ou données).
--   data       : l'élément tel que l'app le range dans le bloc JSON.
--   deleted_at : suppression douce. Aucune ligne n'est jamais effacée par l'app.
--   updated_at : posé par la base à chaque écriture (touch_sync_row).
create table if not exists public.pieces (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (char_length(id) between 1 and 200),
  list text not null default 'active' check (list in ('active', 'trash', 'archive')),
  data jsonb not null check (octet_length(data::text) < 5000000),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.outfits (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (char_length(id) between 1 and 200),
  list text not null default 'active' check (list in ('active', 'trash')),
  data jsonb not null check (octet_length(data::text) < 5000000),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.worn_entries (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (char_length(id) between 1 and 200),
  list text not null default 'active' check (list = 'active'),
  data jsonb not null check (octet_length(data::text) < 5000000),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Une ligne par réglage. Seul réglage pour l'instant : id = 'tastes' (goûts sur les idées).
create table if not exists public.user_settings (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (char_length(id) between 1 and 200),
  list text not null default 'active' check (list = 'active'),
  data jsonb not null check (octet_length(data::text) < 5000000),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create or replace function public.touch_sync_row()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if tg_op = 'UPDATE' then
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

revoke execute on function public.touch_sync_row() from public, anon, authenticated;

-- Chaque compte lit, crée et modifie ses lignes. Pas de suppression par l'API, rien pour anon.
do $$
declare
  t text;
begin
  foreach t in array array['pieces', 'outfits', 'worn_entries', 'user_settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "Lire ses lignes" on public.%I', t);
    execute format('drop policy if exists "Creer ses lignes" on public.%I', t);
    execute format('drop policy if exists "Modifier ses lignes" on public.%I', t);
    execute format(
      'create policy "Lire ses lignes" on public.%I for select to authenticated using (auth.uid() = user_id)', t);
    execute format(
      'create policy "Creer ses lignes" on public.%I for insert to authenticated with check (auth.uid() = user_id)', t);
    execute format(
      'create policy "Modifier ses lignes" on public.%I for update to authenticated '
      'using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update on public.%I to authenticated', t);
    execute format('drop trigger if exists touch_sync_row on public.%I', t);
    execute format(
      'create trigger touch_sync_row before insert or update on public.%I '
      'for each row execute function public.touch_sync_row()', t);
  end loop;
end;
$$;

-- Comptes dont le bloc user_data a été copié dans les lignes (migrate_user_data).
create table if not exists public.sync_migrations (
  user_id uuid primary key references auth.users (id) on delete cascade,
  migrated_at timestamptz not null default now(),
  source_updated_at timestamptz,
  result jsonb not null
);

alter table public.sync_migrations enable row level security;
revoke all on public.sync_migrations from public, anon, authenticated;

-- Écritures d'une ancienne version de l'app dans user_data, après la migration du compte.
-- applied : éléments repris dans les lignes ; ignored : éléments retirés ou modifiés des deux côtés.
create table if not exists public.legacy_writes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  written_at timestamptz not null default now(),
  applied int not null,
  ignored int not null
);

create index if not exists legacy_writes_user_id_idx
  on public.legacy_writes (user_id, written_at desc);

alter table public.legacy_writes enable row level security;
revoke all on public.legacy_writes from public, anon, authenticated;
grant select on public.legacy_writes to authenticated;

drop policy if exists "Lire ses ecritures anciennes" on public.legacy_writes;

create policy "Lire ses ecritures anciennes" on public.legacy_writes
  for select to authenticated using (auth.uid() = user_id);

-- Les éléments d'un bloc user_data, un par ligne. Mêmes types d'identifiant que l'app :
-- nombre pour une pièce, texte pour une tenue ou un port. Pour un identifiant en double,
-- priority garde la garde-robe d'abord, puis les archives, puis la corbeille.
-- direction : 1 si l'app ajoute en fin de liste, -1 si elle ajoute en tête.
create or replace function public.legacy_records(content jsonb)
returns table (table_name text, id text, list text, data jsonb, priority int, direction int, item_position bigint)
language sql
immutable
set search_path = ''
as $$
  with source (table_name, list, block_key, id_path, id_type, priority, direction) as (
    values
      ('pieces', 'active', 'wardrobe', '{piece,id}'::text[], 'number', 1, 1),
      ('pieces', 'archive', 'archive', '{item,piece,id}'::text[], 'number', 2, -1),
      ('pieces', 'trash', 'trash', '{item,piece,id}'::text[], 'number', 3, -1),
      ('outfits', 'active', 'outfits', '{id}'::text[], 'string', 1, -1),
      ('worn_entries', 'active', 'wornLog', '{id}'::text[], 'string', 1, 1)
  )
  select s.table_name, e.value #>> s.id_path, s.list, e.value, s.priority, s.direction, e.ordinality
  from source s
  cross join lateral jsonb_array_elements(
    case when jsonb_typeof(content -> s.block_key) = 'array' then content -> s.block_key else '[]'::jsonb end
  ) with ordinality as e
  where jsonb_typeof(e.value #> s.id_path) = s.id_type
    and char_length(e.value #>> s.id_path) between 1 and 200
  union all
  select 'user_settings', 'tastes', 'active', content -> 'tastes', 1, 1, 1
  where jsonb_typeof(content -> 'tastes') = 'object'
$$;

-- Forme comparée de deux versions d'un élément. location est retiré des pièces :
-- la v2 l'ajoute à chaque pièce du miroir pour les versions d'avant le 29/10/2026.
create or replace function public.legacy_comparable(table_name text, list text, data jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object('list', list, 'data', case
    when table_name <> 'pieces' or jsonb_typeof(data) <> 'object' then data
    when list = 'active' then data - 'location'
    when jsonb_typeof(data -> 'item') = 'object' then jsonb_set(data, '{item}', (data -> 'item') - 'location')
    else data
  end)
$$;

-- Reprend dans les lignes de owner ce qu'une écriture du bloc a changé entre base et incoming.
--   élément nouveau ou modifié, sans ligne : la ligne est créée ;
--   élément modifié, ligne inchangée depuis base : la ligne prend la nouvelle version ;
--   ligne modifiée entre-temps ou supprimée : elle est gardée telle quelle (ignored) ;
--   élément retiré du bloc : ignoré, jamais supprimé (ignored).
-- base = null (migration) : tout élément sans ligne est créé, rien d'autre ne change.
create or replace function public.import_legacy_content(owner uuid, base jsonb, incoming jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  t text;
  table_applied int;
  table_ignored int;
  applied int := 0;
  ignored int := 0;
begin
  foreach t in array array['pieces', 'outfits', 'worn_entries', 'user_settings'] loop
    execute format($sql$
      with incoming_rows as (
        select distinct on (r.id) r.id, r.list, r.data, r.direction, r.item_position
        from public.legacy_records($1) r
        where r.table_name = %1$L
        order by r.id, r.priority, r.item_position
      ),
      base_rows as (
        select distinct on (r.id) r.id, r.list, r.data
        from public.legacy_records($2) r
        where r.table_name = %1$L
        order by r.id, r.priority, r.item_position
      ),
      changed as (
        select i.id, i.list, i.data, i.direction, i.item_position,
               b.id is not null as has_base, b.list as base_list, b.data as base_data
        from incoming_rows i
        left join base_rows b on b.id = i.id
        left join public.%1$I cur on cur.user_id = $3 and cur.id = i.id
        where (b.id is null
               or public.legacy_comparable(%1$L, i.list, i.data)
                  is distinct from public.legacy_comparable(%1$L, b.list, b.data))
          and (cur.id is null
               or cur.deleted_at is not null
               or public.legacy_comparable(%1$L, cur.list, cur.data)
                  is distinct from public.legacy_comparable(%1$L, i.list, i.data))
      ),
      inserted as (
        insert into public.%1$I as r (user_id, id, list, data, created_at)
        select $3, c.id, c.list, c.data, now() + c.direction * c.item_position * interval '1 microsecond'
        from changed c
        on conflict (user_id, id) do nothing
        returning r.id
      ),
      updated as (
        update public.%1$I r
        set list = c.list, data = c.data
        from changed c
        where r.user_id = $3
          and r.id = c.id
          and c.has_base
          and r.deleted_at is null
          and public.legacy_comparable(%1$L, r.list, r.data)
              = public.legacy_comparable(%1$L, c.base_list, c.base_data)
        returning r.id
      ),
      removed as (
        select b.id from base_rows b where not exists (select 1 from incoming_rows i where i.id = b.id)
      )
      select (select count(*) from inserted) + (select count(*) from updated),
             (select count(*) from changed) - (select count(*) from inserted) - (select count(*) from updated)
               + (select count(*) from removed)
    $sql$, t)
    using incoming, base, owner
    into table_applied, table_ignored;
    applied := applied + table_applied;
    ignored := ignored + table_ignored;
  end loop;
  return jsonb_build_object('applied', applied, 'ignored', ignored);
end;
$$;

-- Copie le bloc user_data d'un compte dans les lignes, une seule fois par compte.
-- Rejouable : sans effet si le compte est déjà dans sync_migrations. Ne modifie pas user_data.
create or replace function public.migrate_user_data(owner uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  source_content jsonb;
  source_updated_at timestamptz;
  result jsonb := jsonb_build_object('applied', 0, 'ignored', 0);
begin
  if owner is null or exists (select 1 from public.sync_migrations m where m.user_id = owner) then
    return null;
  end if;
  -- Verrou de lecture : une écriture du bloc pendant la copie attend la fin de la migration,
  -- puis est reprise par import_legacy_user_data.
  select d.content, d.updated_at into source_content, source_updated_at
  from public.user_data d
  where d.user_id = owner
  for share;
  if source_content is not null then
    result := public.import_legacy_content(owner, null, source_content);
  end if;
  insert into public.sync_migrations (user_id, source_updated_at, result)
  values (owner, source_updated_at, result)
  on conflict (user_id) do nothing;
  return result;
end;
$$;

-- Appelée par l'app v2 à la première synchro du compte connecté.
create or replace function public.migrate_my_user_data()
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select public.migrate_user_data(auth.uid());
$$;

-- Bloc écrit sans la marque syncVersion (donc par une ancienne version de l'app) pour un
-- compte déjà migré : ses changements sont repris dans les lignes. Une erreur ici ne doit
-- jamais bloquer l'écriture du bloc : elle devient un avertissement dans les journaux.
create or replace function public.import_legacy_user_data()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  result jsonb;
begin
  if new.content ? 'syncVersion'
     or (tg_op = 'UPDATE' and new.content is not distinct from old.content)
     or not exists (select 1 from public.sync_migrations m where m.user_id = new.user_id) then
    return null;
  end if;
  begin
    result := public.import_legacy_content(
      new.user_id,
      case when tg_op = 'UPDATE' then old.content end,
      new.content
    );
    insert into public.legacy_writes (user_id, applied, ignored)
    values (new.user_id, (result ->> 'applied')::int, (result ->> 'ignored')::int);
  exception when others then
    raise warning 'import_legacy_user_data %: %', new.user_id, sqlerrm;
  end;
  return null;
end;
$$;

drop trigger if exists import_legacy_user_data on public.user_data;

create trigger import_legacy_user_data
  after insert or update on public.user_data
  for each row execute function public.import_legacy_user_data();

revoke execute on function public.legacy_records(jsonb) from public, anon, authenticated;
revoke execute on function public.legacy_comparable(text, text, jsonb) from public, anon, authenticated;
revoke execute on function public.import_legacy_content(uuid, jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public.migrate_user_data(uuid) from public, anon, authenticated;
revoke execute on function public.import_legacy_user_data() from public, anon, authenticated;
revoke execute on function public.migrate_my_user_data() from public, anon;
grant execute on function public.migrate_my_user_data() to authenticated;
