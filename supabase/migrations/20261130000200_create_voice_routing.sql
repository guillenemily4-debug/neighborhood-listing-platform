CREATE TABLE public.voice_routing (
    phone_number text PRIMARY KEY,
    property_id uuid NOT NULL
        REFERENCES public.properties(id)
        ON DELETE CASCADE,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT valid_phone_number
        CHECK (phone_number ~ '^\+[1-9][0-9]{7,14}$')
);

ALTER TABLE public.voice_routing
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.voice_routing
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.voice_routing
TO service_role;