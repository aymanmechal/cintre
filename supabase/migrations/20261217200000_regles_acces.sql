-- Lot 6 : règles d'accès revues.

-- anon n'utilise aucune de ces tables : la page de partage passe par get_shared_look.
revoke all on public.user_data, public.user_data_history, public.shared_looks from anon;

-- L'historique ne se lit que par le tableau de bord et la connexion postgres.
revoke all on public.user_data_history from authenticated;

-- Droits sans usage dans l'app. TRUNCATE ne passe pas par les règles RLS.
revoke truncate, references, trigger
  on public.user_data, public.shared_looks, public.look_votes
  from anon, authenticated;

-- Fonction de déclencheur : rien à appeler directement.
revoke execute on function public.keep_user_data_history() from public, anon, authenticated;

-- Taille d'une sauvegarde de l'app (sans photos) : quelques dizaines de ko.
alter table public.user_data drop constraint if exists user_data_content_size;
alter table public.user_data
  add constraint user_data_content_size check (octet_length(content::text) < 5000000);

-- Un partage contient 1 à 4 tenues (comparaison : 3 au plus).
alter table public.shared_looks drop constraint if exists shared_looks_looks_count;
alter table public.shared_looks
  add constraint shared_looks_looks_count check (
    case when jsonb_typeof(looks) = 'array' then jsonb_array_length(looks) between 1 and 4 else false end
  );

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

-- Photos : 5 Mo au plus, images seulement (l'app envoie du JPEG et du WebP).
update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'photos';
