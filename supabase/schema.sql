-- Gold Rush Tycoon cloud accounts and per-user game saves.
-- Run this once in Supabase Dashboard -> SQL Editor.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_length check (char_length(username) between 3 and 24),
  constraint profiles_username_format check (username ~ '^[A-Za-z0-9_]+$')
);

create unique index if not exists profiles_username_lower_unique
  on public.profiles (lower(username));

create table if not exists public.game_saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  save_data jsonb not null,
  updated_at timestamptz not null default now(),
  constraint game_saves_payload_object check (jsonb_typeof(save_data) = 'object')
);

alter table public.profiles enable row level security;
alter table public.game_saves enable row level security;

-- A player can read and modify only their own profile.
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- A player can read, create and update only their own save.
drop policy if exists "Users can read own save" on public.game_saves;
create policy "Users can read own save"
  on public.game_saves for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own save" on public.game_saves;
create policy "Users can insert own save"
  on public.game_saves for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own save" on public.game_saves;
create policy "Users can update own save"
  on public.game_saves for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create or replace function public.create_tycoon_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_name text;
  safe_name text;
begin
  requested_name := coalesce(
    new.raw_user_meta_data ->> 'username',
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    split_part(coalesce(new.email, 'founder'), '@', 1)
  );
  safe_name := regexp_replace(requested_name, '[^A-Za-z0-9_]', '', 'g');
  safe_name := left(safe_name, 20);
  if char_length(safe_name) < 3 then
    safe_name := 'Founder';
  end if;

  -- Keep the requested username when it is available. Add a short stable suffix only on collision.
  begin
    insert into public.profiles (id, username)
    values (new.id, safe_name)
    on conflict (id) do nothing;
  exception when unique_violation then
    safe_name := left(safe_name, 11) || '_' || left(replace(new.id::text, '-', ''), 8);
    insert into public.profiles (id, username)
    values (new.id, safe_name)
    on conflict (id) do nothing;
  end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_tycoon on auth.users;
create trigger on_auth_user_created_tycoon
after insert on auth.users
for each row execute procedure public.create_tycoon_profile();

-- Explicit table grants complement Row Level Security policies.
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.game_saves to authenticated;
