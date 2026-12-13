# Production Operations Runbook — Neighborhood Listing Platform

**Team:** D — Delta  
**Application:** Next.js / TypeScript / Supabase PostgreSQL  
**Status:** Local Docker deployment and non-root runtime verified; public staging, backup/restore and rollback drills require verification.

## 1. Service endpoints and architecture

| Service | Local endpoint | Public staging |
|---|---|---|
| Frontend | http://localhost:3000 | TBD |
| Listings API | http://localhost:3000/api/listings | TBD: `/api/listings` |
| Health check | http://localhost:3000/api/health | TBD: `/api/health` |
| Supabase API | http://127.0.0.1:54321 | Approved hosted Supabase project |

The current `docker-compose.yml` defines the `app` service, container `neighborhood-listing-app`. It publishes port 3000 to the host loopback interface only. It uses a separately running local Supabase stack, reached from the app container through `host.docker.internal`. The current Compose file is not a public cloud deployment configuration.

## 2. Start and verify the local container

From the repository root in PowerShell, start Docker Desktop and local Supabase. Stop any other Next.js server listening on port 3000 first.

```powershell
npx supabase start
docker compose --env-file .env.docker.local up --build -d
docker compose --env-file .env.docker.local ps
docker exec neighborhood-listing-app whoami
Invoke-RestMethod http://localhost:3000/api/health
Invoke-RestMethod http://localhost:3000/api/listings | ConvertTo-Json -Depth 10
```

The `.env.docker.local` file must contain `LOCAL_SUPABASE_PUBLIC_KEY` for the running local Supabase instance. Keep real credentials out of Git and screenshots. Verify the container runs as a non-root user, health returns HTTP 200, and listings return HTTP 200 with the expected seeded property.

Troubleshooting:

```powershell
docker logs --tail 100 neighborhood-listing-app
npx supabase migration list --local
```

A healthy endpoint does not establish that every listings query works. Check both endpoints. If the application cannot start, verify the environment file, port availability, and database connectivity before changing database state.

## 3. Public staging deployment and updates

The public hosting provider, HTTPS domain, deployment commands, and deployed commit are not yet confirmed. Do not expose the local Supabase development stack publicly.

Before deploying:

1. Choose the approved cloud host and a separate staging Supabase project.
2. Confirm that the hosted database has the expected migrations, RLS policies and permissions. Back up any existing data before applying changes. The cloud listings query previously returned HTTP 500; resolve that before sign-off.
3. Prepare and review a cloud-specific deployment configuration using the approved hosted Supabase URL and publishable key at build and runtime. Keep server secrets in the hosting provider's secret store. Never include service-role or secret keys in `NEXT_PUBLIC_` variables.
4. Use a non-root application container and expose HTTPS through the host's managed ingress or a reverse proxy; restrict database and administrative access.
5. Deploy the approved commit only after required CI checks pass. Record the deployed commit, URL and date.
6. Check `/api/health`, `/api/listings`, browser console, mobile layout and keyboard navigation. Capture evidence.

For subsequent updates, record the current known-good commit or image, deploy the new reviewed version, and repeat smoke tests. A container rebuild can cause brief downtime; no zero-downtime guarantee is made.

## 4. MLS / upstream sync

No live RESO ingestion or manual admin sync endpoint has been verified. Do not invoke an assumed `/api/admin/trigger-sync` route. `EVIDENCE.md` documents a simulated BullMQ/Redis upstream failure drill, not a live MLS integration. Add the actual authenticated sync command and operational ownership only if implemented.

## 5. Database backup and recovery

### Local backup drill (PowerShell)

Use only the local Supabase PostgreSQL container, not a cloud database. Locate it:

```powershell
docker ps --filter "name=supabase_db_" --format "{{.Names}}"
```

If more than one is listed, identify the container for this project first. Set `$db` to the exact confirmed local container name. Store backups outside the Git repository.

```powershell
$db = "<confirmed-local-database-container>"
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backupDir = Join-Path $HOME "neighborhood-db-backups"
New-Item -ItemType Directory -Force -Path $backupDir | Out-Null
$dump = "neighborhood-$stamp.dump"
docker exec $db pg_dump -U postgres -d postgres -Fc -f "/tmp/$dump"
if ($LASTEXITCODE -ne 0) { throw "Database backup failed" }
docker cp "${db}:/tmp/$dump" (Join-Path $backupDir $dump)
if ($LASTEXITCODE -ne 0) { throw "Backup copy failed" }
docker exec $db pg_restore -l "/tmp/$dump" | Select-Object -First 15
if ($LASTEXITCODE -ne 0) { throw "Archive inspection failed" }
Get-Item (Join-Path $backupDir $dump) | Select-Object Name, Length
```

The archive may contain confidential data. Restrict access and do not commit it. The archive inspection is not a substitute for a restore test.

### Restore drill (isolated local scratch database only)

With the archive still present in the local container, create a new, uniquely named scratch database. Do not restore over `postgres` or a live staging/production database.

```powershell
$restoreDb = "capstone_restore_$stamp".Replace("-", "_")
docker exec $db createdb -U postgres -T template0 $restoreDb
if ($LASTEXITCODE -ne 0) { throw "Scratch database creation failed; stop" }
docker exec $db pg_restore -U postgres -d $restoreDb --exit-on-error --no-owner --no-acl "/tmp/$dump"
if ($LASTEXITCODE -ne 0) { throw "Restore failed; do not mark drill passed" }
docker exec $db psql -U postgres -d $restoreDb -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM public.properties;"
docker exec $db psql -U postgres -d postgres -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM public.properties;"
```

Compare counts and verify representative records. Managed Supabase extensions, roles and schemas may require a provider-specific recovery procedure; if the restore fails, retain the error and investigate instead of weakening production security. This drill tests archive recovery, not restoration of all Supabase platform services or permissions. Clean up only the confirmed scratch database and temporary container archive after documenting the results:

```powershell
if ($restoreDb -match '^capstone_restore_\d{8}_\d{6}$') {
    docker exec $db dropdb -U postgres $restoreDb
}
docker exec $db rm -f "/tmp/$dump"
```

Keep the external backup in accordance with the team's retention policy.

### Hosted Supabase recovery

Use the approved project's backup or point-in-time recovery capabilities (availability depends on plan). Confirm retention, recovery target, access controls, and restore procedure before launch. Test recovery against an isolated staging target where possible. A PostgreSQL dump alone does not back up external Storage objects or hosting configuration.

## 6. Emergency rollback

1. Stop further releases and record the failed commit, symptoms, and time.
2. Identify the last verified good release from Git history or the hosting provider's deployment history.
3. Redeploy that exact version using the selected hosting platform. For a Git-based Docker deployment, use a clean deployment checkout and a reviewed cloud-specific Compose file:

   ```bash
   git fetch origin
   git log -n 5 --oneline origin/main
   git switch --detach <GOOD_COMMIT_HASH>
   docker compose -f <VERIFIED_CLOUD_COMPOSE_FILE> up --build -d
   ```

   These are deployment templates, not commands to run against the current local-only Compose file.
4. Verify health, listings, core navigation and logs. Record the recovered version and result.
5. Application rollback does not reverse database migrations. Check schema compatibility first; any database recovery or corrective migration requires a reviewed backup and explicit approval.

## 7. Release gate and evidence

The repository's GitHub Actions workflow is `CI`, with job `validate-test-build`. Require that check on pull requests targeting `main`, together with the required review approval.

- Local accessibility suite: 12 passing tests reported December 12, 2026.
- Local ESLint, production build and TypeScript: passed.
- Post-merge local regression suite: 26/26 Playwright tests passed (10.6 seconds); sponsor selector and URL test output showed 30 successful cases.
- CI #85: `validate-test-build` passed in 3 minutes 39 seconds before the merge; latest post-merge PR checks require confirmation.
- Local Docker verification (December 12, 2026): image built, container healthy, runtime user `node` (UID/GID 1000), database connected, listings returned Sample Family Home.
- Docker-hosted regression suite: pending confirmation.
- Manual screen reader results: pending confirmation.
- Public staging URL, backup/restore and rollback: pending verification.

Record final evidence in `EVIDENCE.md` without including keys, passwords or private database records.

## References

- Docker Compose: https://docs.docker.com/reference/cli/docker/compose/
- PostgreSQL backup: https://www.postgresql.org/docs/current/app-pgdump.html
- PostgreSQL restore: https://www.postgresql.org/docs/current/app-pgrestore.html
- Supabase local and hosted targets: https://supabase.com/docs/guides/local-development/local-and-hosted-projects
