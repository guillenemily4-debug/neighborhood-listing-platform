ALTER TABLE public.property_sponsors
ENABLE ROW LEVEL SECURITY;

GRANT SELECT (
    property_id,
    sponsor_id,
    created_at
)
ON public.property_sponsors
TO anon, authenticated;
