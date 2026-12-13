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
        s.name,
        s.is_active,
        COUNT(e.id) FILTER (
            WHERE e.event_type = 'impression'
        ) AS impressions,
        COUNT(e.id) FILTER (
            WHERE e.event_type = 'click'
        ) AS clicks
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

$json = docker exec $container psql -U postgres -d postgres -Atc $query

if ($LASTEXITCODE -ne 0) {
    throw "Unable to retrieve sponsor analytics."
}

$data = ConvertFrom-Json -InputObject ($json -join "`n") -ErrorAction Stop

$totalImpressions = 0
$totalClicks = 0
$activeSponsors = 0
$rows = ""

foreach ($sponsor in $data) {

    $name = [System.Net.WebUtility]::HtmlEncode(
        [string]$sponsor.name
    )

    $impressions = [long]$sponsor.impressions
    $clicks = [long]$sponsor.clicks

    $totalImpressions += $impressions
    $totalClicks += $clicks

    if ($sponsor.is_active) {
        $status = "Active"
        $activeSponsors++
    } else {
        $status = "Inactive"
    }

    $ctr = if ($impressions -gt 0) {
        "{0:F2}%" -f (100 * $clicks / $impressions)
    } else {
        "N/A"
    }

    $rows += "<tr>
        <td>$name</td>
        <td>$status</td>
        <td>$impressions</td>
        <td>$clicks</td>
        <td>$ctr</td>
    </tr>"
}

$totalCTR = if ($totalImpressions -gt 0) {
    "{0:F2}%" -f (
        100 * $totalClicks / $totalImpressions
    )
} else {
    "N/A"
}

$generated = (Get-Date).ToUniversalTime().ToString("u")

$html = @"
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sponsor Analytics Dashboard</title>
<style>
* { box-sizing: border-box; }

body {
    font-family: Arial, sans-serif;
    background: #f1f5f9;
    color: #0f172a;
    margin: 0;
    padding: 32px;
}

main {
    max-width: 1100px;
    margin: auto;
}

.cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 20px;
    margin: 30px 0;
}

.card {
    background: white;
    padding: 24px;
    border-radius: 12px;
    border: 1px solid #cbd5e1;
}

.metric {
    font-size: 36px;
    font-weight: bold;
    color: #166534;
}

.table-wrapper {
    overflow-x: auto;
}

table {
    width: 100%;
    border-collapse: collapse;
    background: white;
}

th, td {
    padding: 16px;
    text-align: left;
    border-bottom: 1px solid #cbd5e1;
}

th {
    background: #0f172a;
    color: white;
}

footer {
    margin-top: 30px;
    color: #475569;
    font-size: 14px;
    line-height: 1.6;
}

@media (max-width: 600px) {
    body { padding: 16px; }
}
</style>
</head>

<body>
<main>

<h1>Neighborhood Listing Platform</h1>
<h2>Sponsor Analytics Dashboard</h2>
<p>Reporting period: $Month (UTC)</p>
<p>Internal development report</p>

<section class="cards" aria-label="Summary metrics">

<div class="card">
    <p>Currently Active Sponsors</p>
    <div class="metric">$activeSponsors</div>
</div>

<div class="card">
    <p>Total Impressions</p>
    <div class="metric">$totalImpressions</div>
</div>

<div class="card">
    <p>Total Clicks</p>
    <div class="metric">$totalClicks</div>
</div>

<div class="card">
    <p>Click-Through Rate</p>
    <div class="metric">$totalCTR</div>
</div>

</section>

<h2>Sponsor Performance</h2>

<div class="table-wrapper">
<table>
<thead>
<tr>
    <th scope="col">Sponsor</th>
    <th scope="col">Current Status</th>
    <th scope="col">Impressions</th>
    <th scope="col">Clicks</th>
    <th scope="col">CTR</th>
</tr>
</thead>
<tbody>
$rows
</tbody>
</table>
</div>

<footer>
<p>Generated: $generated</p>
<p>CTR = clicks divided by impressions multiplied by 100.</p>
<p>Source: Local Supabase PostgreSQL database.</p>
<p>Counts may include development tests, repeated visits
and automated traffic. Not verified unique visitors
or billing-grade advertising metrics.</p>
</footer>

</main>
</body>
</html>
"@

$folder = Join-Path $HOME "Documents\Private-Marketing-Reports"

New-Item -ItemType Directory -Force $folder | Out-Null

$output = Join-Path $folder "sponsor-analytics-$Month.html"

$html | Set-Content -Path $output -Encoding utf8

Write-Host "Analytics dashboard generated successfully." -ForegroundColor Green

Invoke-Item $output
