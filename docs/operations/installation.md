# Installation and deployment safety

See the [environment variable reference](../environment-variables.md) for the purpose and usage of settings in `.env.example` and the Compose deployment.

Fuyutsuki inspects installation state before exposing first-time setup:

- `installed`: a user exists. A user always prevents reinstallation, even if a secondary marker is missing.
- `not_installed`: the database and required schema are reachable, with no users or installation markers. Setup may proceed after its normal prerequisite checks.
- `unknown`: database access or the required schema cannot be verified. Setup and registration return a safe HTTP 503 response.
- `inconsistent`: one or both installation markers exist without a user. Setup and registration return HTTP 503 until an authorized operator investigates.

Do not delete users, metadata, or the lock file to resolve an inconsistent state. Restore database access, inspect deployment history and backups, then use an authorized recovery procedure.

## Initial owner setup

The first successful setup request creates the installation owner. Until setup completes, anyone who can reach the prepared application's `/setup` page may attempt to create that owner account. Rate limiting and one-time installation state do not prove the request came from the operator.

For a new VPS or Coolify deployment, keep the app private while configuring it: restrict access with the firewall, VPN, temporary proxy access rule, or another operator-controlled network boundary. Configure persistent production secrets and database access, run migrations, complete `/setup` yourself, verify owner sign-in, then remove the temporary restriction and publish the application. Do not expose an initialized-but-unclaimed setup page publicly. If the deployment platform cannot restrict access before setup, use a separate private deployment window or network rule; do not rely on obscurity of the setup URL.

After installation, the application verifies database ownership metadata and a private lock file and refuses reinstall when inconsistent state is detected. Do not remove either installation marker to reopen setup.

## APP_KEY lifecycle

`composer setup` prepares dependencies, a local `.env` when absent, the public storage link, and frontend assets. It never generates `APP_KEY` or runs migrations. For a verified fresh local environment, run these deliberate commands:

```sh
php artisan key:generate
php artisan migrate
```

CI uses the disposable `APP_KEY` in `phpunit.xml`. Staging and production must receive separate persistent keys through deployment secrets (for example, Coolify environment configuration). Never generate a key in an image build or routine redeployment, and never replace an unavailable key automatically. Key rotation is a separately authorized migration procedure because existing encrypted data depends on the old key.

## Production deployment checklist

- Set `APP_ENV=production`, `APP_DEBUG=false`, a public HTTPS `APP_URL`, and a unique persistent `APP_KEY` from the platform's secret store. Do not ship `.env` or credentials in an image or repository.
- Use PostgreSQL with a dedicated least-privileged application role. Keep database access private to the application network and configure persistent backups.
- Run `composer install --no-dev --optimize-autoloader`, install frontend dependencies from the lockfile, and build assets during the release/image build. Never copy development dependencies or build secrets into a public image.
- Run `php artisan migrate --force` as an explicit release step before exposing first-time setup. Do not run schema migrations on every web request or independently on every replica.
- For non-container deployments using local attachment storage, run `php artisan storage:link` and verify the web server can read `storage/app/public`. The container entrypoint creates the link automatically.
- Ensure the application user can write only the required Laravel `storage/` and `bootstrap/cache/` paths. Keep private uploads and `storage/app/private` outside the web root; publish only intended public assets.
- Terminate TLS at a trusted proxy, configure `TRUSTED_PROXIES` with only the actual proxy IPs/CIDRs (leave it unset for direct exposure), and ensure the proxy forwards HTTPS metadata correctly. Never use `*` or trust arbitrary client-supplied forwarded headers. Verify `request()->ip()` reports the actual client address.
- Configure a durable session/cache/queue strategy appropriate to the replica count. Run queue workers and the Laravel scheduler as supervised processes; restart workers after each deployment.
- Keep the service behind an operator-only network boundary until setup is complete and sign-in has been verified. Then publish it and verify `/up`, HTTPS cookies, login, and an authorized admin route. When TLS terminates at a proxy, set `SESSION_SECURE_COOKIE=true` and test the cookie flags through the public HTTPS URL.
- Monitor and retain application, deployment, database, and host authentication logs; test a backup restore before relying on a backup for recovery.

## Docker Compose / Coolify deployment

The repository includes a production-oriented `compose.yaml` and multi-stage `deploy/Dockerfile` for a single-host deployment. The image builds frontend assets and Composer production dependencies, serves Laravel through Nginx/PHP-FPM, and supervises the optional queue worker and scheduler. PostgreSQL data and Laravel application storage use persistent volumes. This is a reference recipe, not a substitute for testing the target host, backups, resource sizing, and recovery process.

1. Clone the repository and create a private deployment environment file. Set a unique persistent `APP_KEY`, `APP_URL`, `APP_ENV=production`, `APP_DEBUG=false`, strong unique `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD` values for the least-privileged app role, and a separate strong `POSTGRES_ADMIN_PASSWORD` for the PostgreSQL bootstrap superuser. The Compose bootstrap creates the app role as database owner; the app itself does not use the superuser. Configure `MAIL_HOST`, `MAIL_FROM_ADDRESS`, and any needed `MAIL_USERNAME`/`MAIL_PASSWORD`; `MAIL_SCHEME` defaults to TLS. Never use values from a development `.env` or commit the production file.
2. Keep the app private. Compose binds to `127.0.0.1` by default; configure Coolify's private routing or an operator-only firewall/VPN boundary before changing `APP_BIND_ADDRESS` to a public interface. Do not publish the service before owner setup.
3. Build and start PostgreSQL and the app with `docker compose up -d --build`. Apply schema changes as a controlled release step using `docker compose exec app php artisan migrate --force`; do not put migrations in the container startup path or run them independently across replicas.
4. While access remains restricted, open `/setup`, create the owner account, and verify owner sign-in. Only then configure public TLS routing and publish the service. Set `SESSION_SECURE_COOKIE=true` when HTTPS terminates at a proxy and configure only trusted proxy addresses.
5. Verify `/up`, HTTPS cookie flags, login, and an authorized admin route. Confirm the queue worker and scheduler are enabled as intended, persist important files under the mounted application storage, and test database and file-volume backup restoration.

The Compose example enables database-backed sessions, cache, and queues, and supervises queue/scheduler processes in the app container. For multi-replica or higher-availability deployments, use shared state and dedicated supervised worker/scheduler services rather than scaling this single-container example unchanged. This deployment recipe has not been exercised against a live Coolify/VPS host; validate it in a private staging environment before production use.
