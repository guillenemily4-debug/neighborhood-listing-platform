CREATE TABLE public.voice_webhook_events (
    call_sid text PRIMARY KEY,
    response_twiml text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT valid_call_sid
    CHECK (call_sid ~ '^CA[0-9a-fA-F]{32}$')
);

ALTER TABLE public.voice_webhook_events
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.voice_webhook_events
FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT
ON TABLE public.voice_webhook_events
TO service_role;