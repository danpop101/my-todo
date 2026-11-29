-- Create profiles table linked to auth.users
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'user' check (role in ('user', 'admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for role lookups
create index profiles_role_idx on public.profiles (role);

-- Auto-update updated_at
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- Enable RLS
alter table public.profiles enable row level security;

-- Users can view their own profile
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- Admins can view all profiles
create policy "Admins can view all profiles"
  on public.profiles for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin' and is_active = true
    )
  );

-- Admins can update profiles (role, is_active)
create policy "Admins can update profiles"
  on public.profiles for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin' and is_active = true
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin' and is_active = true
    )
  );

-- Trigger: auto-create profile on new user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'user');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Backfill profiles for existing users
insert into public.profiles (id, email, role)
select id, email, 'user'
from auth.users
where id not in (select id from public.profiles)
on conflict (id) do nothing;

-- Update todos RLS: admins can view all todos
create policy "Admins can view all todos"
  on public.todos for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin' and is_active = true
    )
  );

-- Admins can update any todo (including reassign)
create policy "Admins can update any todo"
  on public.todos for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin' and is_active = true
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin' and is_active = true
    )
  );

-- Admins can delete any todo
create policy "Admins can delete any todo"
  on public.todos for delete
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin' and is_active = true
    )
  );
