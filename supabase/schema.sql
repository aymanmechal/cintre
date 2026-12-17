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
