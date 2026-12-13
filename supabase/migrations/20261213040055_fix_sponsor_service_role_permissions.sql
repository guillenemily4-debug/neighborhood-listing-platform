-- Allow server-side sponsor lookups for event tracking.

GRANT SELECT (id, is_active)
ON TABLE public.sponsors
TO service_role;