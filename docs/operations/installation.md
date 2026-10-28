# Installation and deployment safety

Fuyutsuki inspects installation state before exposing first-time setup:

- `installed`: a user exists. A user always prevents reinstallation, even if a secondary marker is missing.
- `not_installed`: the database and required schema are reachable, with no users or installation markers. Setup may proceed after its normal prerequisite checks.
- `unknown`: database access or the required schema cannot be verified. Setup and registration return a safe HTTP 503 response.
- `inconsistent`: one or both installation markers exist without a user. Setup and registration return HTTP 503 until an authorized operator investigates.

Do not delete users, metadata, or the lock file to resolve an inconsistent state. Restore database access, inspect deployment history and backups, then use an authorized recovery procedure.

## APP_KEY lifecycle

`composer setup` only prepares dependencies, a local `.env` when absent, and frontend assets. It never generates `APP_KEY` or runs migrations. For a verified fresh local environment, run these deliberate commands:

```sh
php artisan key:generate
php artisan migrate
```

CI uses the disposable `APP_KEY` in `phpunit.xml`. Staging and production must receive separate persistent keys through deployment secrets (for example, Coolify environment configuration). Never generate a key in an image build or routine redeployment, and never replace an unavailable key automatically. Key rotation is a separately authorized migration procedure because existing encrypted data depends on the old key.
