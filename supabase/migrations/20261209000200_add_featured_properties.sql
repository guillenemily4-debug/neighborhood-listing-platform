ALTER TABLE public.properties
ADD COLUMN is_featured BOOLEAN NOT NULL DEFAULT FALSE,
ADD COLUMN featured_until TIMESTAMPTZ;

ALTER TABLE public.properties
ADD CONSTRAINT properties_featured_check
CHECK (
    (NOT is_featured AND featured_until IS NULL)
    OR
    (
        is_featured
        AND is_approved
        AND featured_until IS NOT NULL
    )
);

CREATE INDEX properties_featured_idx
ON public.properties (featured_until)
WHERE is_featured = TRUE AND is_approved = TRUE;

CREATE POLICY "Users cannot insert featured properties"
ON public.properties
AS RESTRICTIVE
FOR INSERT
TO anon, authenticated
WITH CHECK (
    is_featured = FALSE
    AND featured_until IS NULL
);

CREATE POLICY "Users cannot grant featured placement"
ON public.properties
AS RESTRICTIVE
FOR UPDATE
TO anon, authenticated
USING (TRUE)
WITH CHECK (
    is_featured = FALSE
    AND featured_until IS NULL
);
