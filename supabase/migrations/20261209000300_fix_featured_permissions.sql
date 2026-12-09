ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;

GRANT SELECT (
    id,
    title,
    description,
    address,
    city,
    state,
    zip_code,
    price,
    bedrooms,
    bathrooms,
    created_at,
    is_approved,
    is_featured,
    featured_until
)
ON public.properties
TO anon, authenticated;
