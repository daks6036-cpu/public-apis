-- Per-user smartoai.apis API keys.
-- The raw key is returned once by issue_user_api_key; only its SHA-256 hash
-- is stored. All ownership checks use auth.uid(), never a caller-supplied user id.

create extension if not exists pgcrypto with schema public;

create table public.user_api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'My API key',
  key_prefix text not null unique,
  key_hash text not null unique,
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz,
  constraint user_api_keys_name_length check (char_length(name) between 1 and 80),
  constraint user_api_keys_hash_format check (key_hash ~ '^[0-9a-f]{64}$')
);

create index user_api_keys_user_id_idx on public.user_api_keys (user_id, created_at desc);

alter table public.user_api_keys enable row level security;
revoke all on public.user_api_keys from anon, authenticated;

-- Authenticated users can create a key for themselves. The unique constraints
-- make accidental or malicious reuse of the same key impossible; the loop also
-- handles the vanishingly unlikely random collision without returning a duplicate.
create or replace function public.issue_user_api_key(p_name text default 'My API key')
returns table (
  id uuid,
  name text,
  key_prefix text,
  created_at timestamptz,
  api_key text
)
language plpgsql
security definer
set search_path = pg_catalog, extensions, public
as $$
declare
  v_user uuid := auth.uid();
  v_name text;
  v_raw text;
  v_hash text;
  v_prefix text;
  v_id uuid;
  v_created timestamptz;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  v_name := left(btrim(coalesce(p_name, 'My API key')), 80);
  if v_name = '' then v_name := 'My API key'; end if;

  loop
    v_raw := 'sai_' || encode(gen_random_bytes(32), 'hex');
    v_hash := encode(digest(v_raw, 'sha256'), 'hex');
    v_prefix := left(v_raw, 16);
    begin
      insert into public.user_api_keys (user_id, name, key_prefix, key_hash)
      values (v_user, v_name, v_prefix, v_hash)
      returning user_api_keys.id, user_api_keys.created_at into v_id, v_created;
      exit;
    exception when unique_violation then
      -- Retry with a fresh random key rather than ever returning a duplicate.
    end;
  end loop;

  return query select v_id, v_name, v_prefix, v_created, v_raw;
end;
$$;

-- Metadata only: neither the raw key nor its hash leaves the database.
create or replace function public.list_user_api_keys()
returns table (
  id uuid,
  name text,
  key_prefix text,
  created_at timestamptz,
  last_used_at timestamptz,
  revoked_at timestamptz
)
language sql
security definer
set search_path = pg_catalog, extensions, public
as $$
  select k.id, k.name, k.key_prefix, k.created_at, k.last_used_at, k.revoked_at
  from public.user_api_keys k
  where k.user_id = auth.uid()
  order by k.created_at desc;
$$;

create or replace function public.revoke_user_api_key(p_id uuid)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, extensions, public
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  update public.user_api_keys k
  set revoked_at = now()
  where k.id = p_id and k.user_id = v_user and k.revoked_at is null;
  return found;
end;
$$;

-- Server-only verifier for the app's own API. It is deliberately not granted
-- to anon/authenticated callers; the server uses the service-role credential.
create or replace function public.authenticate_user_api_key(p_secret text)
returns table (
  id uuid,
  user_id uuid,
  key_prefix text,
  created_at timestamptz,
  last_used_at timestamptz
)
language plpgsql
security definer
set search_path = pg_catalog, extensions, public
as $$
declare
  v_hash text;
begin
  if p_secret is null or p_secret !~ '^sai_[0-9a-f]{64}$' then
    return;
  end if;
  v_hash := encode(digest(p_secret, 'sha256'), 'hex');
  update public.user_api_keys k
  set last_used_at = now()
  where k.key_hash = v_hash and k.revoked_at is null;
  if not found then return; end if;
  return query
    select k.id, k.user_id, k.key_prefix, k.created_at, k.last_used_at
    from public.user_api_keys k
    where k.key_hash = v_hash;
end;
$$;

revoke all on function public.issue_user_api_key(text) from public, anon, authenticated;
revoke all on function public.list_user_api_keys() from public, anon, authenticated;
revoke all on function public.revoke_user_api_key(uuid) from public, anon, authenticated;
revoke all on function public.authenticate_user_api_key(text) from public, anon, authenticated;

grant execute on function public.issue_user_api_key(text) to authenticated;
grant execute on function public.list_user_api_keys() to authenticated;
grant execute on function public.revoke_user_api_key(uuid) to authenticated;
grant execute on function public.authenticate_user_api_key(text) to service_role;

comment on table public.user_api_keys is 'Per-user API key metadata and hashes; raw keys are never stored.';
comment on function public.issue_user_api_key(text) is 'Issue a unique random key to the authenticated user; returns the raw key once.';
comment on function public.authenticate_user_api_key(text) is 'Server-only verification of an active smartoai.apis API key.';
