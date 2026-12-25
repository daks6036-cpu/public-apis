-- pgcrypto is installed in Supabase's extensions schema. Keep trusted
-- extension functions ahead of public while retaining explicit public table names.
ALTER FUNCTION public.issue_user_api_key(text) SET search_path = pg_catalog, extensions, public;
ALTER FUNCTION public.authenticate_user_api_key(text) SET search_path = pg_catalog, extensions, public;
ALTER FUNCTION public.list_user_api_keys() SET search_path = pg_catalog, extensions, public;
ALTER FUNCTION public.revoke_user_api_key(uuid) SET search_path = pg_catalog, extensions, public;
