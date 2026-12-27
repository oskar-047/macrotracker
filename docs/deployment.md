# Deployment Guide

Follow [Getting Started](../README.md#getting-started) to clone the repository, configure Google sign-in with the production callback URL, and prepare `.env`. Use the production steps below instead of **Run locally**.

## Production Configuration

Set `APP_ENV=production` and set `APP_VERSION` to the release version in `.env`. The [production Compose configuration](../compose.prod.yml) already sets `OAUTH_DEV=false`, so authentication cookies require HTTPS.

The default setup assumes separate hosts for development and production. Running both from the same checkout uses the same Compose project, so they share service containers and the PostgreSQL volume. A development migration run there can modify the production database.

If you deploy your own instance, replace the English and Spanish privacy policies referenced in [`PrivacyPolicyPage.tsx`](../app/frontend/src/app/pages/PrivacyPolicyPage.tsx) before building the frontend. Identify the data controller and contact details for your instance, and make sure the statements about providers, storage locations, and retention match your deployment.

Compose publishes only the project's [Nginx service](../infra/nginx/nginx.conf) on `127.0.0.1:8080`. All other services remain internal to the Compose network.

To expose MacroTrack publicly, configure a reverse proxy on the same host to terminate TLS and forward requests to `http://127.0.0.1:8080`. Preserve the public `Host` header and set `X-Forwarded-Proto` to `https`. FastAPI uses the public host and scheme to build the Google callback URL. The consent endpoint also checks that the host and port in `Origin` match `Host`.

If the host proxy is Nginx, add this block to its HTTPS `server` configuration:

```nginx
location / {
    proxy_pass http://127.0.0.1:8080;
    proxy_set_header Host $http_host;
    proxy_set_header X-Forwarded-Proto https;
}
```

## Migrations and Startup

```sh
make alembic-upgrade MIGRATION_ENV=prod && make prod
```

The first target builds the migration image and applies pending migrations. The second builds and starts the production services; it does not apply migrations.

## Verify the Deployment

- Request `/healthz` and `/readyz` on the public HTTPS domain. Both should return `200` with the JSON string `"ok"`. `/healthz` checks that the backend is running; `/readyz` checks that it can connect to PostgreSQL.
- Sign in with Google using a test account and reload the page to verify that the session persists.

## Maintenance

- **Session cleanup:** `session-cleanup` removes expired or revoked sessions on startup and one hour after each successful run. On failure, it rolls back the transaction and retries after five minutes. Follow its logs with `make logs-session-cleanup`.
- **Log rotation:** Docker rotates backend and session cleanup logs at 10 MB, keeping up to five files per container.
