# Session Cleanup

The production `session-cleanup` service deletes sessions whose `expires_at` is at or before the cleanup cutoff, or whose `revoked_at` is not null. Active sessions are preserved. Each run uses a new database session and commits on success or rolls back on failure.

Cleanup runs immediately on startup and then one hour after each successful run. Failed runs are logged with a traceback and retried after five minutes. SIGTERM and SIGINT interrupt the waiting period and request shutdown after any ongoing cleanup, subject to Docker's stop timeout.

The service reuses the exact backend image, including the job copied by the existing `COPY src/ src/` instruction. Docker Compose provides environment variables from the existing `.env` file. No host cron, additional Python dependencies, or published database port is required. Deploying the stack requires the usual Docker access.

## Production Deployment

Run from the repository root:

```bash
make prod
```

This builds the shared backend image and starts the production services, including cleanup. The cleanup service never pulls its image from a registry; the backend build must provide it. Docker restarts the service unless explicitly stopped.

## Logs

```bash
make logs-session-cleanup
```

Successful runs log the number of deleted sessions and elapsed time. Container logs rotate at 10 MB with three files retained.
