-- Midterm Version B: API table permissions
-- RLS policies remain enabled.

GRANT USAGE ON SCHEMA public
TO anon, authenticated;
-- Public service discovery
GRANT SELECT ON public.services
TO anon, authenticated;
GRANT SELECT ON public.service_categories
TO anon, authenticated;
GRANT SELECT ON public.service_category_mappings
TO anon, authenticated;
-- Authenticated provider operations
GRANT SELECT ON public.profiles
TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.services
TO authenticated;
-- Booking creation without public read access
GRANT INSERT ON public.bookings
TO anon, authenticated;
-- RLS restricts reads to providers and admins
GRANT SELECT ON public.bookings
TO authenticated;
