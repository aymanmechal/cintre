-- Lot 6 : quota des fonctions Gemini, par compte et par jour (jour UTC).
-- Les fonctions recognize et stylist appellent use_ai_quota avec le jeton de la personne.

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
