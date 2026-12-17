-- Lot 6 : votes limités. Un vote par navigateur et par partage, 500 votes par partage au plus.
-- On ne vote plus en écrivant dans la table, mais par vote_shared_look.

alter table public.look_votes
  add column if not exists voter uuid not null default gen_random_uuid();
alter table public.look_votes alter column voter drop default;

alter table public.look_votes drop constraint if exists look_votes_one_per_voter;
alter table public.look_votes
  add constraint look_votes_one_per_voter unique (shared_id, voter);

drop policy if exists "Donner son avis" on public.look_votes;
revoke insert, update, delete on public.look_votes from anon, authenticated;
revoke all on public.look_votes from anon;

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
