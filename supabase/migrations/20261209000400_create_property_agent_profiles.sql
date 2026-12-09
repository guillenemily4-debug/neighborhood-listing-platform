CREATE TABLE public.property_agent_profiles (
    property_id UUID PRIMARY KEY
        REFERENCES public.properties(id) ON DELETE CASCADE,

    display_name TEXT NOT NULL
        CHECK (length(btrim(display_name)) BETWEEN 1 AND 100),

    brokerage TEXT
        CHECK (length(brokerage) <= 150),

    bio TEXT
        CHECK (length(bio) <= 1000),

    is_demo BOOLEAN NOT NULL DEFAULT FALSE,

    is_published BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.property_agent_profiles
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.property_agent_profiles
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.property_agent_profiles
TO anon, authenticated;

CREATE POLICY "Public can view published property agents"
ON public.property_agent_profiles
FOR SELECT
TO anon, authenticated
USING (
    is_published = TRUE
    AND EXISTS (
        SELECT 1
        FROM public.properties p
        WHERE p.id = property_id
        AND p.is_approved = TRUE
    )
);
