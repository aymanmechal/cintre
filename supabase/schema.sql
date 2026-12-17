-- État complet de la base, pour un projet Supabase neuf (SQL Editor, en une fois).
-- Les changements passent par supabase/migrations/ ; ce fichier les reprend tous.
-- Mode d'emploi : docs/backend/supabase.md.

create table if not exists public.user_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  content jsonb not null,
  updated_at timestamptz not null default now(),
  -- Taille d'une sauvegarde de l'app (sans photos) : quelques dizaines de ko.
  constraint user_data_content_size check (octet_length(content::text) < 5000000)
);

alter table public.user_data enable row level security;

drop policy if exists "Lire ses donnees" on public.user_data;
drop policy if exists "Creer ses donnees" on public.user_data;
drop policy if exists "Modifier ses donnees" on public.user_data;

create policy "Lire ses donnees" on public.user_data
  for select using (auth.uid() = user_id);

create policy "Creer ses donnees" on public.user_data
  for insert with check (auth.uid() = user_id);

create policy "Modifier ses donnees" on public.user_data
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Photos : 5 Mo au plus, images seulement (l'app envoie du JPEG et du WebP).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Lire ses photos" on storage.objects;
drop policy if exists "Ajouter ses photos" on storage.objects;
drop policy if exists "Modifier ses photos" on storage.objects;
drop policy if exists "Supprimer ses photos" on storage.objects;

create policy "Lire ses photos" on storage.objects
  for select using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Ajouter ses photos" on storage.objects
  for insert with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Modifier ses photos" on storage.objects
  for update using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Supprimer ses photos" on storage.objects
  for delete using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

create table if not exists public.shared_looks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) <= 200),
  looks jsonb not null check (octet_length(looks::text) < 3000000),
  created_at timestamptz not null default now(),
  -- Un partage contient 1 à 4 tenues (comparaison : 3 au plus).
  constraint shared_looks_looks_count check (
    case when jsonb_typeof(looks) = 'array' then jsonb_array_length(looks) between 1 and 4 else false end
  )
);

alter table public.shared_looks enable row level security;

drop policy if exists "Lire ses partages" on public.shared_looks;
drop policy if exists "Creer ses partages" on public.shared_looks;
drop policy if exists "Supprimer ses partages" on public.shared_looks;

create policy "Lire ses partages" on public.shared_looks
  for select using (auth.uid() = user_id);

create policy "Creer ses partages" on public.shared_looks
  for insert with check (auth.uid() = user_id);

create policy "Supprimer ses partages" on public.shared_looks
  for delete using (auth.uid() = user_id);

-- 50 partages par compte au plus. L'app affiche « too_many_shares ».
create or replace function public.limit_shared_looks()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.shared_looks where user_id = new.user_id) >= 50 then
    raise exception 'too_many_shares';
  end if;
  return new;
end;
$$;

revoke execute on function public.limit_shared_looks() from public, anon, authenticated;

drop trigger if exists limit_shared_looks on public.shared_looks;

create trigger limit_shared_looks
  before insert on public.shared_looks
  for each row execute function public.limit_shared_looks();

create table if not exists public.look_votes (
  id bigint generated always as identity primary key,
  shared_id uuid not null references public.shared_looks (id) on delete cascade,
  choice text not null check (char_length(choice) between 1 and 8),
  created_at timestamptz not null default now(),
  -- Identifiant tiré au hasard par le navigateur (cintre.voterId) : un vote par partage.
  voter uuid not null,
  constraint look_votes_one_per_voter unique (shared_id, voter)
);

alter table public.look_votes enable row level security;

drop policy if exists "Donner son avis" on public.look_votes;
drop policy if exists "Lire les avis de ses partages" on public.look_votes;

create policy "Lire les avis de ses partages" on public.look_votes
  for select using (
    exists (select 1 from public.shared_looks s where s.id = shared_id and s.user_id = auth.uid())
  );

create or replace function public.get_shared_look(look_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'id', s.id,
    'title', s.title,
    'looks', s.looks,
    'votes', coalesce((select jsonb_agg(v.choice) from look_votes v where v.shared_id = s.id), '[]'::jsonb)
  )
  from shared_looks s
  where s.id = look_id;
$$;

grant execute on function public.get_shared_look(uuid) to anon, authenticated;

-- On ne vote pas en écrivant dans look_votes, mais par vote_shared_look.
-- voter_id : identifiant tiré au hasard et gardé par le navigateur (cintre.voterId).
-- Rend false si le partage n'existe pas, si le choix ne lui correspond pas,
-- si ce navigateur a déjà voté ou si le partage a déjà 500 votes.
create or replace function public.vote_shared_look(look_id uuid, voter_id uuid, vote_choice text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  look_count int;
begin
  select jsonb_array_length(s.looks) into look_count
  from public.shared_looks s
  where s.id = look_id;

  if look_count is null then
    return false;
  end if;
  if look_count > 1 then
    if vote_choice !~ '^[0-9]$' or vote_choice::int >= look_count then
      return false;
    end if;
  elsif vote_choice not in ('love', 'fire', 'unsure') then
    return false;
  end if;
  if (select count(*) from public.look_votes v where v.shared_id = look_id) >= 500 then
    return false;
  end if;

  insert into public.look_votes (shared_id, voter, choice)
  values (look_id, voter_id, vote_choice)
  on conflict (shared_id, voter) do nothing;
  return found;
end;
$$;

revoke execute on function public.vote_shared_look(uuid, uuid, text) from public;
grant execute on function public.vote_shared_look(uuid, uuid, text) to anon, authenticated;

-- Historique : chaque version remplacée de user_data est gardée 90 jours.
-- Pas de règle d'accès : seuls le tableau de bord et la connexion postgres la lisent.
create table if not exists public.user_data_history (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  content jsonb not null,
  updated_at timestamptz,
  replaced_at timestamptz not null default now()
);

create index if not exists user_data_history_user_id_idx
  on public.user_data_history (user_id, replaced_at desc);

alter table public.user_data_history enable row level security;

create or replace function public.keep_user_data_history()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' or old.content is distinct from new.content then
    insert into public.user_data_history (user_id, content, updated_at)
    values (old.user_id, old.content, old.updated_at);
    delete from public.user_data_history
    where user_id = old.user_id and replaced_at < now() - interval '90 days';
  end if;
  return coalesce(new, old);
end;
$$;

drop trigger if exists keep_user_data_history on public.user_data;

create trigger keep_user_data_history
  before update or delete on public.user_data
  for each row execute function public.keep_user_data_history();

revoke execute on function public.keep_user_data_history() from public, anon, authenticated;
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default current_date,
  function_name text not null check (function_name in ('recognize', 'stylist')),
  count int not null default 1,
  primary key (user_id, day, function_name)
);

alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;

-- Compte un appel et rend true, ou rend false si le quota du jour est atteint.
-- recognize : 30 par jour ; stylist : 20 par jour.
create or replace function public.use_ai_quota(function_name text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  daily_limit int := case function_name when 'recognize' then 30 when 'stylist' then 20 end;
  used int;
begin
  if auth.uid() is null or daily_limit is null then
    return false;
  end if;
  insert into public.ai_usage as u (user_id, day, function_name, count)
  values (auth.uid(), current_date, use_ai_quota.function_name, 1)
  on conflict on constraint ai_usage_pkey do update
    set count = u.count + 1
    where u.count < daily_limit
  returning u.count into used;
  return used is not null;
end;
$$;

revoke execute on function public.use_ai_quota(text) from public, anon;
grant execute on function public.use_ai_quota(text) to authenticated;

-- Droits des rôles de l'API. anon n'utilise aucune table : la page de partage passe par get_shared_look.
revoke all on public.user_data, public.user_data_history, public.shared_looks, public.look_votes from anon;
revoke all on public.user_data_history from authenticated;
revoke truncate, references, trigger, insert, update, delete on public.look_votes from authenticated;
revoke truncate, references, trigger on public.user_data, public.shared_looks from authenticated;

-- Synchro v2 (lot 5) : une ligne par pièce, tenue, port et réglage. Voir docs/architecture/synchro.md.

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
