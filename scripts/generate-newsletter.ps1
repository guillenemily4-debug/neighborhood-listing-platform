$ErrorActionPreference = "Stop"

$container = "supabase_db_neighborhood-listing-platform"

$query = @"
SELECT json_build_object(
    'property', (
        SELECT row_to_json(p)
        FROM (
            SELECT
                id,
                title,
                city,
                state,
                price,
                bedrooms,
                bathrooms,
                description
            FROM public.properties
            WHERE is_approved = TRUE
            AND title = 'Sample Family Home'
            ORDER BY id
            LIMIT 1
        ) p
    ),
    'sponsor', (
        SELECT row_to_json(s)
        FROM (
            SELECT
                name,
                description,
                website_url
            FROM public.sponsors
            WHERE is_active = TRUE
            AND name IN (
                'Community Coffee Shop',
                'Sample Neighborhood Cafe'
            )
            AND website_url ~ '^https://example[.]com(/|$)'
            ORDER BY name
            LIMIT 1
        ) s
    )
);
"@

$json = docker exec $container psql `
    -U postgres -d postgres -v ON_ERROR_STOP=1 -Atc $query

if ($LASTEXITCODE -ne 0) {
    throw "Unable to retrieve newsletter information."
}

$data = ConvertFrom-Json -InputObject ($json -join "`n")

if (-not $data.property) {
    throw "No approved demonstration property found."
}

function Encode-Html($value) {
    return [System.Net.WebUtility]::HtmlEncode(
        [string]$value
    )
}

$property = $data.property

$title = Encode-Html $property.title
$city = Encode-Html $property.city
$state = Encode-Html $property.state
$description = Encode-Html $property.description
$bedrooms = Encode-Html $property.bedrooms
$bathrooms = Encode-Html $property.bathrooms

$price = '$' + (
    [decimal]$property.price
).ToString("N0", [cultureinfo]"en-US")

$propertyUrl = "http://localhost:3000/properties/$($property.id)"

$date = Get-Date -Format "MMMM dd, yyyy"

$sponsorSection = ""

if ($data.sponsor) {

    $sponsorName = Encode-Html $data.sponsor.name
    $sponsorDescription = Encode-Html $data.sponsor.description

    $sponsorSection = @"
<section class="sponsor">
    <p class="label">DEMONSTRATION ADVERTISEMENT</p>
    <h2>$sponsorName</h2>
    <p>$sponsorDescription</p>
    <a class="button" href="https://example.com">
        Visit Sponsor Website
    </a>
</section>
"@
}

$html = @"
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Neighborhood Listing Platform Newsletter</title>

<style>
* {
    box-sizing: border-box;
}

body {
    margin: 0;
    padding: 24px;
    background: #f1f5f9;
    color: #0f172a;
    font-family: Arial, sans-serif;
    line-height: 1.7;
}

main {
    max-width: 700px;
    margin: auto;
    background: white;
    border-radius: 12px;
    overflow: hidden;
}

header {
    padding: 36px;
    background: #172554;
    color: white;
}

header h1 {
    margin: 12px 0;
    font-size: 32px;
}

.content {
    padding: 32px;
}

.label {
    font-size: 12px;
    font-weight: bold;
    letter-spacing: 1px;
}

.property {
    padding: 24px;
    border: 1px solid #cbd5e1;
    border-radius: 10px;
    margin: 24px 0;
}

.price {
    font-size: 30px;
    font-weight: bold;
    color: #166534;
}

.sponsor {
    background: #fef3c7;
    border: 1px solid #d97706;
    border-radius: 10px;
    padding: 24px;
    margin: 24px 0;
}

.button {
    display: inline-block;
    background: #1e40af;
    color: white;
    padding: 12px 22px;
    border-radius: 6px;
    text-decoration: none;
    font-weight: bold;
}

a:focus-visible {
    outline: 3px solid #2563eb;
    outline-offset: 4px;
}

hr {
    border: 0;
    border-top: 1px solid #cbd5e1;
    margin: 28px 0;
}

footer {
    background: #f8fafc;
    color: #475569;
    padding: 24px;
    font-size: 13px;
    text-align: center;
}

@media (max-width: 600px) {
    body { padding: 8px; }
    header, .content { padding: 20px; }
}
</style>
</head>

<body>
<main>

<header>
    <p class="label">BIWEEKLY NEWSLETTER</p>
    <h1>Neighborhood Listing Platform</h1>
    <p>Discover your next neighborhood.</p>
    <p>$date</p>
</header>

<div class="content">

<h2>Welcome to Our Neighborhood</h2>

<p>
Explore available properties, discover local businesses,
and connect with real estate professionals.
</p>

<section class="property">

    <p class="label">PROPERTY SPOTLIGHT</p>

    <h2>$title</h2>

    <p>$city, $state</p>

    <p class="price">$price</p>

    <p>$bedrooms bedrooms | $bathrooms bathrooms</p>

    <p>$description</p>

    <a class="button" href="$propertyUrl">
        View Property
    </a>

</section>

$sponsorSection

<hr>

<h2>Plan Your Next Home Purchase</h2>

<p>
Explore estimated monthly mortgage payments using
our interactive mortgage calculator.
</p>

<a class="button" href="$propertyUrl">
    Explore Mortgage Calculator
</a>

<hr>

<h2>Grow Your Business With Us</h2>

<p>
Discover proposed sponsorship and realtor partnership
opportunities on the Neighborhood Listing Platform.
</p>

<ul>
    <li>Header Showcase Sponsorship</li>
    <li>Property Detail Exclusive</li>
    <li>Featured Property Listing</li>
    <li>Premium Agent Profile</li>
    <li>Proposed Newsletter Sponsorship</li>
</ul>

<a class="button" href="http://localhost:3000/partners">
    Partner With Us
</a>

</div>

<footer>
    <p>Neighborhood Listing Platform</p>
    <p>Los Angeles County, California</p>
    <p>University Project - Demonstration Newsletter</p>
    <p>This newsletter has not been distributed.</p>
    <p>Production newsletters will require consent,
    unsubscribe controls and verified sender information.</p>
</footer>

</main>
</body>
</html>
"@

$folder = Join-Path $HOME "Documents\Private-Marketing-Reports\Newsletters"

New-Item -ItemType Directory -Force $folder | Out-Null

$filename = "newsletter-$(Get-Date -Format 'yyyy-MM-dd').html"

$output = Join-Path $folder $filename

$html | Set-Content -LiteralPath $output -Encoding utf8

Write-Host "Newsletter generated successfully." -ForegroundColor Green

Invoke-Item $output
