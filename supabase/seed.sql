
-- Fictional data for local development and CI testing.
-- Do not use real customer information.
-- Do not run this seed against the production database.

-- 1. Create a fictional property owner.
-- This account is only used for database relationships.

INSERT INTO auth.users (
    id,
    email,
    raw_user_meta_data
)
VALUES (
    '11111111-1111-4111-8111-111111111111',
    'sample-owner@example.com',
    '{"full_name": "Sample Property Owner"}'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- 2. Create the owner's profile.

INSERT INTO public.profiles (
    id,
    full_name
)
VALUES (
    '11111111-1111-4111-8111-111111111111',
    'Sample Property Owner'
)
ON CONFLICT (id) DO NOTHING;

-- 3. Create an approved sample property.

INSERT INTO public.properties (
    id,
    owner_id,
    title,
    description,
    address,
    city,
    state,
    zip_code,
    price,
    bedrooms,
    bathrooms,
    is_approved
)
SELECT
    '22222222-2222-4222-8222-222222222222',
    '11111111-1111-4111-8111-111111111111',
    'Sample Family Home',
    'A fictional three-bedroom family home used for development and automated testing.',
    '123 Sample Street',
    'Los Angeles',
    'CA',
    '90001',
    450000.00,
    3,
    2.0,
    TRUE
WHERE NOT EXISTS (
    SELECT 1
    FROM public.properties
    WHERE title = 'Sample Family Home'
)
ON CONFLICT (id) DO NOTHING;

-- 4. Create fictional sponsor data.

INSERT INTO public.sponsors (
    name,
    description,
    website_url,
    is_active
)
SELECT
    'Sample Neighborhood Cafe',
    'Fictional local coffee shop',
    'https://example.com/cafe',
    TRUE
WHERE NOT EXISTS (
    SELECT 1 FROM public.sponsors
    WHERE name = 'Sample Neighborhood Cafe'
);

INSERT INTO public.sponsors (
    name,
    description,
    website_url,
    is_active
)
SELECT
    'Sample Home Services',
    'Fictional home maintenance business',
    'https://example.com/services',
    FALSE
WHERE NOT EXISTS (
    SELECT 1 FROM public.sponsors
    WHERE name = 'Sample Home Services'
);
