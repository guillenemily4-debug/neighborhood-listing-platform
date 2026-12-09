CREATE TABLE public.sponsor_events (
    id UUID PRIMARY KEY,
    sponsor_id UUID NOT NULL
        REFERENCES public.sponsors(id) ON DELETE RESTRICT,
    event_type TEXT NOT NULL
        CHECK (event_type IN ('impression', 'click')),
    placement TEXT NOT NULL DEFAULT 'homepage'
        CHECK (placement IN ('homepage', 'property_detail')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX sponsor_events_sponsor_idx
ON public.sponsor_events (sponsor_id, created_at);

ALTER TABLE public.sponsor_events
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.sponsor_events
FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT ON public.sponsor_events
TO service_role;
