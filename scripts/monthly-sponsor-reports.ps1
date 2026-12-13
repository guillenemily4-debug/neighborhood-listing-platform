param(
    [ValidatePattern("^\d{4}-(0[1-9]|1[0-2])$")]
    [string]$Month = (Get-Date).ToUniversalTime().ToString("yyyy-MM")
)

$ErrorActionPreference = "Stop"

$container = "supabase_db_neighborhood-listing-platform"

$query = @"
SELECT COALESCE(json_agg(r), '[]'::json)
FROM (
    SELECT
        s.id,
        s.name,
        s.is_active,

        COUNT(e.id) FILTER (
            WHERE e.event_type = 'impression'
        ) AS impressions,

        COUNT(e.id) FILTER (
            WHERE e.event_type = 'click'
        ) AS clicks,

        COUNT(e.id) FILTER (
            WHERE e.placement = 'homepage'
            AND e.event_type = 'impression'
        ) AS homepage_impressions,

        COUNT(e.id) FILTER (
            WHERE e.placement = 'homepage'
            AND e.event_type = 'click'
        ) AS homepage_clicks,

        COUNT(e.id) FILTER (
            WHERE e.placement = 'property_detail'
            AND e.event_type = 'impression'
        ) AS property_impressions,

        COUNT(e.id) FILTER (
            WHERE e.placement = 'property_detail'
            AND e.event_type = 'click'
        ) AS property_clicks

    FROM public.sponsors s

    LEFT JOIN public.sponsor_events e
        ON s.id = e.sponsor_id
        AND e.created_at >= (
            '${Month}-01'::date::timestamp
            AT TIME ZONE 'UTC'
        )
        AND e.created_at < (
            ('${Month}-01'::date + INTERVAL '1 month')
            AT TIME ZONE 'UTC'
        )

    GROUP BY s.id, s.name, s.is_active
    ORDER BY s.name
) r;
"@

$json = docker exec $container psql `
    -U postgres -d postgres -v ON_ERROR_STOP=1 -Atc $query

if ($LASTEXITCODE -ne 0) {
    throw "Unable to retrieve sponsor performance data."
}

$data = ConvertFrom-Json -InputObject ($json -join "`n")

$folder = Join-Path $HOME "Documents\Private-Marketing-Reports\$Month"

New-Item -ItemType Directory -Force $folder | Out-Null

function Get-CTR($impressions, $clicks) {
    if ($impressions -gt 0) {
        return ("{0:F2}%" -f (
            100.0 * $clicks / $impressions
        ))
    }

    return "N/A"
}

$count = 0

foreach ($sponsor in $data) {

    $name = [System.Net.WebUtility]::HtmlEncode(
        [string]$sponsor.name
    )

    $impressions = [long]$sponsor.impressions
    $clicks = [long]$sponsor.clicks

    $ctr = Get-CTR $impressions $clicks

    $homeImpressions = [long]$sponsor.homepage_impressions
    $homeClicks = [long]$sponsor.homepage_clicks

    $propertyImpressions = [long]$sponsor.property_impressions
    $propertyClicks = [long]$sponsor.property_clicks

    $homeCTR = Get-CTR $homeImpressions $homeClicks

    $propertyCTR = Get-CTR $propertyImpressions $propertyClicks

    $status = if ($sponsor.is_active) {
        "Active"
    } else {
        "Inactive"
    }

    $html = @"
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Monthly Sponsor Performance Report</title>

<style>
* { box-sizing: border-box; }

body {
    font-family: Arial, sans-serif;
    margin: 0;
    padding: 30px;
    color: #0f172a;
    background: #f1f5f9;
}

main {
    max-width: 960px;
    margin: auto;
    background: white;
    padding: 32px;
    border-radius: 12px;
}

header {
    border-bottom: 3px solid #1e40af;
    padding-bottom: 20px;
}

.cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 16px;
    margin: 30px 0;
}

.card {
    border: 1px solid #cbd5e1;
    background: #f8fafc;
    border-radius: 10px;
    padding: 20px;
}

.metric {
    color: #1e40af;
    font-size: 30px;
    font-weight: bold;
}

.table-wrapper {
    overflow-x: auto;
}

table {
    width: 100%;
    border-collapse: collapse;
}

th, td {
    padding: 14px;
    text-align: left;
    border-bottom: 1px solid #cbd5e1;
}

th {
    background: #1e40af;
    color: white;
}

footer {
    margin-top: 30px;
    color: #475569;
    font-size: 14px;
    line-height: 1.6;
}

@media (max-width: 600px) {
    body { padding: 12px; }
    main { padding: 16px; }
}

@media print {
    body { background: white; padding: 0; }
}
</style>
</head>

<body>
<main>

<header>
    <h1>Neighborhood Listing Platform</h1>
    <h2>Monthly Sponsor Performance Report</h2>
    <p>Reporting period: $Month (UTC)</p>
</header>

<h2>$name</h2>

<p>Current sponsor status: $status</p>
<p>Internal demonstration report</p>

<section class="cards" aria-label="Performance metrics">

    <div class="card">
        <p>Total Impressions</p>
        <div class="metric">$impressions</div>
    </div>

    <div class="card">
        <p>Total Clicks</p>
        <div class="metric">$clicks</div>
    </div>

    <div class="card">
        <p>Click-Through Rate</p>
        <div class="metric">$ctr</div>
    </div>

</section>

<h2>Advertisement Placement Performance</h2>

<div class="table-wrapper">
<table>
<thead>
<tr>
    <th scope="col">Placement</th>
    <th scope="col">Impressions</th>
    <th scope="col">Clicks</th>
    <th scope="col">CTR</th>
</tr>
</thead>

<tbody>
<tr>
    <td>Homepage</td>
    <td>$homeImpressions</td>
    <td>$homeClicks</td>
    <td>$homeCTR</td>
</tr>

<tr>
    <td>Property Details</td>
    <td>$propertyImpressions</td>
    <td>$propertyClicks</td>
    <td>$propertyCTR</td>
</tr>
</tbody>
</table>
</div>

<h2>Effective Cost Per Click</h2>

<p>Not available until verified sponsorship costs
are associated with this sponsor.</p>

<p>Formula: sponsorship cost divided by recorded clicks.</p>

<footer>
<p>Source: Local Supabase analytics database.</p>

<p>CTR = clicks divided by impressions multiplied by 100.</p>

<p>These figures may include development tests,
repeated visits and automated traffic.
They are not verified unique visitor counts
or billing-grade advertising measurements.</p>

<p>No real customer payments are collected.</p>
</footer>

</main>
</body>
</html>
"@

    $output = Join-Path $folder "sponsor-$($sponsor.id).html"

    $html | Set-Content -LiteralPath $output -Encoding utf8

    $count++

    Write-Host "Report generated: $($sponsor.name)" -ForegroundColor Green
}

Write-Host "$count sponsor reports generated." -ForegroundColor Green

Invoke-Item $folder
