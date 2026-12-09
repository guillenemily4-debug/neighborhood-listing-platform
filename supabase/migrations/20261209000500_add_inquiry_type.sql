ALTER TABLE public.inquiries
ADD COLUMN inquiry_type TEXT NOT NULL DEFAULT 'contact'
CHECK (inquiry_type IN ('contact', 'tour'));

ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.inquiries
FROM PUBLIC, anon, authenticated;

GRANT INSERT (
    property_id,
    sender_name,
    sender_email,
    message,
    inquiry_type
)
ON public.inquiries TO service_role;
