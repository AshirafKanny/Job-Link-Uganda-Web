# Deployment: VPS (Coolify) + GitHub Actions

Since December 2026 the site runs on the company VPS instead of Vercel. The
database moved from Neon to Postgres on the same VPS.

Builds run on the fork **`kiwanacollins/Job-Link-Uganda-Web`** (git remote
`deploy`), because GitHub Actions is locked on the original
`AshirafKanny/Job-Link-Uganda-Web` account (billing). Push to both:

```bash
git push origin main && git push deploy main
```

```
git push deploy main ──► GitHub Actions ──► GHCR image ──► Coolify pulls + restarts
                    │  lint, types, tests
                    │  SSH tunnel ──► VPS Postgres (127.0.0.1:5433)
                    │  npm run ci  (migrate, check, next build)
```

The VPS never builds: building Next.js needs several GB of RAM, which the
server does not have to spare. Actions builds, the server only pulls.

## Pieces

| Piece | Where |
|---|---|
| Workflow | `.github/workflows/deploy.yml` |
| Runtime image | `Dockerfile` (+ `.dockerignore`): packages `.next/standalone` only |
| Image | `ghcr.io/kiwanacollins/job-link-uganda-web:latest` (and `:<commit sha>`) |
| App | Coolify project **Job Link Uganda** → `job-link-uganda-web` (Docker image app, port 3000, memory 768 MB, domains `www.joblinkuganda.com` + `joblinkuganda.com`, apex redirects to www) |
| Database | Coolify service `job-link-uganda-db`: `postgres:18-alpine` (same major version as Neon), memory 384 MB, volume `joblink-pg18`, published on **127.0.0.1:5433 only** (never public). The app reaches it as `postgres-vpeujracxrvhaugd77zcjtcj:5432` on the `coolify` network. |
| Build-time DB access | A deploy key in the VPS `authorized_keys` restricted to `permitopen="127.0.0.1:5433"`, no shell, no commands. Its private half is the `VPS_TUNNEL_KEY` secret. |

`next build` uses webpack (`next build --webpack` in `package.json`):
Turbopack in Next 16.3.6 fails on the `next/font/google` imports in the
frontend layout ("next/font/google queries have exactly one entry").

## Configuration

Build values (fork → Settings → Secrets and variables → Actions) are listed
at the top of `deploy.yml`. Values that end up in rendered pages
(`NEXT_PUBLIC_*`, `SITE_INDEXABLE`, `FEATURE_*`) must be identical in GitHub
and in Coolify, because pages are pre-rendered at build time and re-rendered
at runtime.

Runtime values live in Coolify (app → Environment Variables): `DATABASE_URL`,
`PAYLOAD_SECRET`, `S3_*`, `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_EMAIL`,
`TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_*`, `SITE_INDEXABLE`, `FEATURE_*`, and
later `PESAPAL_*` / `R2_*` for candidate registration.

## Everyday use

- Deploy: push to `main` (or run the workflow by hand from the Actions tab).
- A failed check, migration or build stops the run before anything is
  deployed; the live site keeps running the previous image.
- Roll back: in Coolify set the image tag to an earlier commit sha and
  redeploy, or re-run an older workflow run.
- Database backup: `ssh server 'docker exec postgres-vpeujracxrvhaugd77zcjtcj pg_dump -U joblink -Fc joblink' > joblink-$(date +%F).dump`

## DNS

`joblinkuganda.com` uses Hostinger DNS (`dns-parking.com` nameservers), managed
in hPanel by the account that owns the domain. For the VPS:

| Type | Name | Value |
|---|---|---|
| A | `@` | `207.180.249.87` |
| CNAME | `www` | `joblinkuganda.com` (or an A record to `207.180.249.87`) |

Keep the Zoho mail records (MX `mx/mx2/mx3.zoho.com`, the SPF TXT
`v=spf1 include:zohomail.com ~all`, the Zoho and Google verification TXT
records) exactly as they are. Coolify's proxy issues the Let's Encrypt
certificates once both names point at the VPS.
