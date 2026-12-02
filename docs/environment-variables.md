# Environment variables

This document describes the environment configuration for Fuyutsuki, including supported values, default settings, dependencies, and production recommendations.

The `.env.example` file contains the local development configuration. Copy it to `.env` for development. Production environments should use a deployment platform or secret manager to supply secrets and environment-specific values.

**Configuration source:** [`.env.example`](../.env.example), the Laravel `config/` directory, and Fuyutsuki's application-specific services.

## 1. Configuration conventions

### Requirement classifications

| Classification | Meaning |
|---|---|
| Required | Necessary for a correctly initialized installation. |
| Production required | Must be explicitly configured for a production deployment. |
| Conditional | Required only when the corresponding service or feature is enabled. |
| Optional | Uses the configured fallback unless overridden. |

### Value conventions

| Notation | Meaning |
|---|---|
| `true` / `false` | Boolean value. |
| `null` | No explicit value, where supported. |
| `value1` / `value2` | Available alternatives. |
| `<string>` | User-defined text. |
| `<integer>` | Whole number. |
| `<hostname>` | Server hostname or IP address. |
| `<URL>` | Complete URL, including the scheme. |
| `<path>` | Filesystem path. |

**Important distinctions:**

- **Example default:** The value included in `.env.example`.
- **Configuration fallback:** The value used by application configuration when an environment variable is omitted.
- **Supported option:** A value defined by the current application configuration. Some options still require additional packages or infrastructure.
- **Recommended value:** A deployment recommendation, not necessarily an application default.

Do not assume that every standard Laravel environment variable is supported by Fuyutsuki without checking its configuration.

## 2. Required configuration

| Variable | Requirement | Development | Production |
|---|---|---|---|
| `APP_KEY` | Required | Generated key | Persistent generated key |
| `APP_ENV` | Production required | `local` | `production` |
| `APP_DEBUG` | Production required | `true` | `false` |
| `APP_URL` | Production required | `http://localhost:8000` | `https://app.example.com` |
| `DB_CONNECTION` | Conditional | `sqlite` | `pgsql` recommended |
| `DB_DATABASE` | Conditional | SQLite file or configured default | Existing database name |
| `DB_HOST` | Conditional | `127.0.0.1` or service hostname | Private database hostname |
| `DB_PORT` | Conditional | Driver-specific port | Driver-specific port |
| `DB_USERNAME` | Conditional | Local database user | Dedicated application user |
| `DB_PASSWORD` | Conditional | Local credential | Secret-managed credential |
| `AWS_DEFAULT_REGION` | Conditional | Not needed for local storage | Required for configured S3 storage |
| `AWS_BUCKET` | Conditional | Not needed for local storage | Required for S3 storage |
| `MAIL_FROM_ADDRESS` | Conditional | Development sender | Verified sender address |

`DB_DATABASE` does not need an explicit `.env` entry when using Laravel's configured default SQLite file, provided the file exists and is accessible.

For production, PostgreSQL is the recommended database for Fuyutsuki, but it is not the only configured driver.

## 3. Application configuration

| Variable | Available values / format | Example default | Description |
|---|---|---|---|
| `APP_NAME` | Any application name | `Laravel` | Framework application identity. |
| `APP_ENV` | `local`, `testing`, `staging`, `production`, or a custom environment name | `local` | Determines environment-specific behavior. |
| `APP_KEY` | Laravel-generated encryption key | Empty | Encryption key for application secrets and encrypted data. |
| `APP_DEBUG` | `true`, `false` | `true` | Enables detailed exception output. |
| `APP_URL` | `http://...`, `https://...` | `http://localhost:8000` | Canonical application URL. |
| `APP_LOCALE` | Locale with installed translations, such as `en`, `id` | `en` | Framework default language. |
| `APP_FALLBACK_LOCALE` | Available translation locale | `en` | Fallback when a translation is missing. |
| `APP_FAKER_LOCALE` | Faker locale, such as `en_US`, `id_ID` | `en_US` | Development and testing data generation. |
| `APP_MAINTENANCE_DRIVER` | `file`, `cache`, `array` | `file` | Laravel maintenance-state backend. |
| `APP_MAINTENANCE_STORE` | Configured cache store name | Not set | Cache store used when maintenance mode uses the cache driver. |
| `PHP_CLI_SERVER_WORKERS` | Positive integer, such as `2`, `4`, `8` | Not set | Worker count for PHP's development server. |
| `BCRYPT_ROUNDS` | Integer work factor; typically `10`–`14` | `12` | Computational cost of bcrypt hashing. |
| `TRUSTED_PROXIES` | Comma-separated IP addresses or CIDR ranges | Not set | Trusted reverse proxies for forwarded request metadata. |

### Additional application overrides

These are recognized by the current configuration even though they are not included in `.env.example`.

| Variable | Available values | Fallback | Description |
|---|---|---|---|
| `APP_VERSION` | Version string, e.g. `1.2.0` | `dev` | Application version identifier. |
| `APP_PREVIOUS_KEYS` | Comma-separated previous encryption keys | Empty | Supports decrypting data encrypted with previous keys during a controlled key rotation. |

### Application security guidance

- Generate `APP_KEY` with `php artisan key:generate` for a new installation. Do not regenerate it during ordinary deployments.
- Keep `APP_DEBUG=false` in production.
- Use `APP_URL=https://...` when the application is publicly deployed over HTTPS.
- Only trust verified reverse proxy addresses. Do not use a blanket trusted-proxy setting without understanding the deployment network.
- Prefer `file` maintenance mode on a single server, or a correctly configured shared cache store for multi-instance deployments. The `array` driver is not suitable for persistent production maintenance state.
- Benchmark bcrypt cost before increasing `BCRYPT_ROUNDS`.

Fuyutsuki's dashboard localization currently restricts language selection to `en` and `id`. Setting another `APP_LOCALE` value does not automatically create translations for it.

## 4. Logging and diagnostics

| Variable | Available values / format | Example default | Description |
|---|---|---|---|
| `LOG_CHANNEL` | `stack`, `single`, `daily`, `monthly`, `slack`, `papertrail`, `stderr`, `syslog`, `errorlog`, `null` | `stack` | Selects a configured logging channel. |
| `LOG_STACK` | Comma-separated configured channels, e.g. `single,stderr` | `single` | Channels used by `stack`. |
| `LOG_DEPRECATIONS_CHANNEL` | `null` or a configured log channel | `null` | Routes PHP and library deprecation messages. |
| `LOG_LEVEL` | `debug`, `info`, `notice`, `warning`, `error`, `critical`, `alert`, `emergency` | `debug` | Minimum recorded log severity. |
| `LOG_DAILY_DAYS` | Positive integer | `14` fallback | Maximum number of daily log files retained. |
| `LOG_DEPRECATIONS_TRACE` | `true`, `false` | `false` fallback | Enables additional deprecation tracing. |

### Recommended logging profiles

| Environment | `LOG_CHANNEL` | `LOG_LEVEL` |
|---|---|---|
| Local development | `stack` | `debug` |
| Production, traditional server | `daily` | `warning` or `info` |
| Production, Docker/Coolify | `stderr` | `warning` or `info` |
| Automated tests | `null` or isolated test channel | `error` |

The recommended level depends on monitoring and operational requirements. An `info` level provides better operational visibility but produces more log volume.

For Docker deployments, `stderr` is often preferable because the container runtime can collect logs without relying exclusively on application log files.

The `slack` and `papertrail` channels require their associated transport configuration.

### Additional logging variables

The current configuration also recognizes:

- `LOG_SLACK_WEBHOOK_URL`, `LOG_SLACK_USERNAME`, `LOG_SLACK_EMOJI`
- `LOG_PAPERTRAIL_HANDLER`, `PAPERTRAIL_URL`, `PAPERTRAIL_PORT`
- `LOG_STDERR_FORMATTER`, `LOG_SYSLOG_FACILITY`

Configure these only when the corresponding channel is used.

Do not log passwords, session cookies, authorization headers, encryption keys, or access tokens.

## 5. Database configuration

### Database drivers

| `DB_CONNECTION` | Default port | Requirements | Usage |
|---|---|---|---|
| `sqlite` | N/A | SQLite PDO support and writable database file | Lightweight development and small deployments |
| `pgsql` | `5432` | PostgreSQL and `pdo_pgsql` | Recommended production driver |
| `mysql` | `3306` | MySQL and `pdo_mysql` | Supported alternative |
| `mariadb` | `3306` | MariaDB and compatible PHP driver | Supported alternative |
| `sqlsrv` | `1433` | SQL Server PDO drivers | Requires additional environment preparation |

All five connections are defined in the current `config/database.php`.

### Database variables

| Variable | Available values / format | Default / fallback | Description |
|---|---|---|---|
| `DB_CONNECTION` | `sqlite`, `pgsql`, `mysql`, `mariadb`, `sqlsrv` | `sqlite` | Database connection name. |
| `DB_URL` | Connection URL, e.g. `pgsql://user:password@host:5432/database` | Not set | Optional database connection URL. |
| `DB_HOST` | IP address or hostname | `127.0.0.1` for common network drivers | Database server address. |
| `DB_PORT` | Integer, `1`–`65535` | Driver-specific | Database service port. |
| `DB_DATABASE` | Database name or SQLite file path | `database/database.sqlite` for SQLite | Database identifier. |
| `DB_USERNAME` | String | `root` for configured network drivers | Database username. |
| `DB_PASSWORD` | String | Empty | Database password. |
| `DB_SOCKET` | Unix socket path | Empty | Local MySQL/MariaDB socket override. |
| `DB_CHARSET` | Driver-supported charset, e.g. `utf8`, `utf8mb4` | Driver-specific | Database connection charset. |
| `DB_COLLATION` | Driver-supported collation, e.g. `utf8mb4_unicode_ci` | MySQL/MariaDB fallback | Database collation for supported drivers. |
| `DB_FOREIGN_KEYS` | `true`, `false` | `true` | SQLite foreign-key enforcement. |
| `DB_SSLMODE` | `disable`, `allow`, `prefer`, `require`, `verify-ca`, `verify-full` | `prefer` | PostgreSQL TLS behavior. |

`DB_URL` is an alternative to separately providing connection parameters. When configured, its URL components can override the corresponding individual connection settings.

### PostgreSQL example

| Variable | Example value |
|---|---|
| `DB_CONNECTION` | `pgsql` |
| `DB_HOST` | `postgres` |
| `DB_PORT` | `5432` |
| `DB_DATABASE` | `fuyutsuki` |
| `DB_USERNAME` | `fuyutsuki_app` |
| `DB_PASSWORD` | Secret-managed password |
| `DB_SSLMODE` | `verify-full` when certificate validation is correctly configured |

Inside a Docker network, `127.0.0.1` refers to the current container, not another service. Use the configured database service hostname.

Use a dedicated database account with only the privileges required by the application. Avoid using PostgreSQL's bootstrap administrator as the application account.

**Production recommendation:** Require encrypted database transport where appropriate. Prefer verified TLS certificates rather than merely enabling encryption without server identity verification.

### Advanced database overrides

| Variable | Available values / format | Purpose |
|---|---|---|
| `MYSQL_ATTR_SSL_CA` | Certificate file path | MySQL TLS CA certificate. |
| `DB_CACHE_CONNECTION` | Configured database connection name | Cache-table connection. |
| `DB_CACHE_TABLE` | Table name | Cache records table; defaults to `cache`. |
| `DB_CACHE_LOCK_CONNECTION` | Database connection name | Database cache lock connection. |
| `DB_CACHE_LOCK_TABLE` | Table name | Cache lock table. |
| `DB_QUEUE_CONNECTION` | Database connection name | Queue job database. |
| `DB_QUEUE_TABLE` | Table name | Jobs table; defaults to `jobs`. |
| `DB_QUEUE` | Queue name | Default queue name. |
| `DB_QUEUE_RETRY_AFTER` | Positive integer, seconds | Database queue retry timeout; defaults to `90`. |

These values normally do not require changes for a standard installation.

## 6. Sessions and cookies

### Session drivers

| `SESSION_DRIVER` | Description | Recommendation |
|---|---|---|
| `database` | Persists sessions in a database table | Recommended Fuyutsuki default |
| `redis` | Stores sessions in Redis | Suitable for larger deployments |
| `file` | Stores sessions on local disk | Single-instance development |
| `memcached` | Stores sessions in Memcached | Requires an available Memcached service |
| `dynamodb` | Stores sessions in DynamoDB | Specialized AWS deployments |
| `cookie` | Stores encrypted session data in the browser cookie | Not recommended for Fuyutsuki's server-side revocation requirements |
| `array` | Nonpersistent in-memory sessions | Automated tests only |

**Important:** Fuyutsuki's session revocation functionality depends on database-backed session records in the current implementation. Do not switch session drivers without testing security controls, including session invalidation and concurrent-session restrictions.

### Session variables

| Variable | Available values / format | Default | Description |
|---|---|---|---|
| `SESSION_DRIVER` | Driver listed above | `database` | Session backend. |
| `SESSION_LIFETIME` | Positive integer, minutes | `120` | Framework idle session lifetime. |
| `SESSION_ENCRYPT` | `true`, `false` | `false` | Encrypt stored session data. |
| `SESSION_PATH` | Cookie path | `/` | Session cookie URL scope. |
| `SESSION_DOMAIN` | `null` or domain, e.g. `.example.com` | `null` | Cookie domain scope. |
| `SESSION_SECURE_COOKIE` | `true`, `false`, `null` | `null` fallback | Restricts cookies to HTTPS when true. |
| `SESSION_CONNECTION` | Configured database/Redis connection | `null` | Explicit session connection. |
| `SESSION_TABLE` | Table name | `sessions` | Session database table. |
| `SESSION_STORE` | Configured cache store | `null` | Cache-backed session store. |
| `SESSION_EXPIRE_ON_CLOSE` | `true`, `false` | `false` | Requests browser-close session expiration. |
| `SESSION_COOKIE` | Cookie name | Derived from `APP_NAME` | Session cookie identifier. |
| `SESSION_HTTP_ONLY` | `true`, `false` | `true` | Prevents JavaScript from reading the cookie. |
| `SESSION_SAME_SITE` | `lax`, `strict`, `none`, `null` | `lax` | Controls cross-site cookie behavior. |
| `SESSION_PARTITIONED_COOKIE` | `true`, `false` | `false` | Enables partitioned cookies for supported browser contexts. |

### Fuyutsuki dashboard behavior

The current `SetSessionLifetime` middleware applies `authentication.session_idle_timeout_minutes` to `session.lifetime` during web requests.

This dashboard setting defaults to 120 minutes and permits values from 1 to 10,080 minutes.

Therefore, changing only `SESSION_LIFETIME` may not change the effective web-session idle timeout.

### Recommended production cookies

| Variable | Recommended value |
|---|---|
| `SESSION_SECURE_COOKIE` | `true` |
| `SESSION_HTTP_ONLY` | `true` |
| `SESSION_SAME_SITE` | `lax` |
| `SESSION_DOMAIN` | `null`, unless cross-subdomain behavior is intentional |
| `SESSION_PARTITIONED_COOKIE` | `false`, unless specifically required |

`SESSION_SAME_SITE=none` requires secure cookie handling in modern browsers. Partitioned cookies additionally require compatible SameSite and Secure settings.

Do not loosen cookie scope or disable HTTP-only protection merely to accommodate frontend JavaScript.

## 7. Cache configuration

### Cache backends

| `CACHE_STORE` | Description | Requirements |
|---|---|---|
| `array` | Request-local cache | No external dependency |
| `database` | Cache records in database | Database and cache migration |
| `file` | Filesystem cache | Writable storage |
| `redis` | Redis-backed cache | Redis service and client |
| `memcached` | Memcached-backed cache | Memcached service and PHP extension |
| `dynamodb` | AWS DynamoDB cache | AWS SDK/configuration |
| `storage` | Laravel filesystem-backed storage | Configured filesystem disk |
| `octane` | Cache associated with Laravel Octane | Octane runtime |
| `failover` | Tries configured cache stores in sequence | Usable underlying stores |

These names correspond to cache stores configured in the current repository. Not every store has its dependencies installed.

### Cache variables

| Variable | Available values | Default | Description |
|---|---|---|---|
| `CACHE_STORE` | Configured cache store name | `database` | Default caching backend. |
| `CACHE_PREFIX` | String | Application-derived | Namespaces application cache keys. |

For small deployments, `database` is a reasonable starting point. If request profiling identifies database-cache contention, Redis may be more appropriate.

Avoid using `array` as a production cache for persistent application settings because values do not persist between requests.

## 8. Queue and broadcasting configuration

### Queue drivers

| `QUEUE_CONNECTION` | Behavior | Suitable for |
|---|---|---|
| `sync` | Executes jobs immediately in the current process | Development and simple synchronous tasks |
| `database` | Stores queued jobs in a database | Standard deployment |
| `redis` | Stores jobs in Redis | Higher-throughput deployments |
| `sqs` | Amazon SQS integration | AWS-hosted deployments |
| `beanstalkd` | Beanstalkd job queue | Specialized infrastructure |
| `deferred` | Defers execution until after the HTTP response | Short deferred work |
| `background` | Starts background execution | Supported process environments |
| `failover` | Uses configured queue connections in order | Resilience configuration |

### Queue variables

| Variable | Available values / format | Default | Description |
|---|---|---|---|
| `QUEUE_CONNECTION` | Configured queue driver | `database` | Default job execution backend. |
| `QUEUE_FAILED_DRIVER` | `database-uuids`, `dynamodb`, `file`, `null` | `database-uuids` | Failed-job storage backend. |
| `REDIS_QUEUE_CONNECTION` | Redis connection name | `default` | Redis queue connection. |
| `REDIS_QUEUE` | Queue name | `default` | Redis queue name. |
| `REDIS_QUEUE_RETRY_AFTER` | Positive integer, seconds | `90` | Redis job retry interval. |

The current configuration also defines `SQS_PREFIX`, `SQS_QUEUE`, `SQS_SUFFIX`, and Beanstalkd-specific overrides.

**Operational requirement:** Using `database` or `redis` queues requires an active queue worker. Configuring the backend alone does not process queued jobs.

### Broadcasting

`BROADCAST_CONNECTION` is present in `.env.example` with the value `log`.

However, a project-level `config/broadcasting.php` file was not found on the reviewed branch. Treat its available runtime drivers as requiring verification before documenting values such as `reverb`, `pusher`, or `redis` as active project capabilities.

## 9. Redis and Memcached

### Redis

| Variable | Available values / format | Default | Description |
|---|---|---|---|
| `REDIS_CLIENT` | `phpredis`, `predis` | `phpredis` | Redis client implementation. |
| `REDIS_HOST` | Hostname or IP | `127.0.0.1` | Redis server. |
| `REDIS_PORT` | Integer, usually `6379` | `6379` | Redis service port. |
| `REDIS_USERNAME` | String or `null` | `null` | Redis ACL username. |
| `REDIS_PASSWORD` | String or `null` | `null` | Redis credential. |
| `REDIS_URL` | Redis connection URL | `null` | Combined connection parameters. |
| `REDIS_DB` | Nonnegative integer | `0` | Default Redis logical database. |
| `REDIS_CACHE_DB` | Nonnegative integer | `1` | Cache Redis logical database. |
| `REDIS_PREFIX` | String | Application-derived | Redis key prefix. |
| `REDIS_CLUSTER` | Client-supported cluster strategy | `redis` | Redis clustering behavior. |
| `REDIS_PERSISTENT` | `true`, `false` | `false` | Persistent connection behavior. |

`phpredis` requires the PHP Redis extension. `predis` requires the corresponding Composer package.

Additional advanced overrides include `REDIS_MAX_RETRIES`, `REDIS_BACKOFF_ALGORITHM`, `REDIS_BACKOFF_BASE`, and `REDIS_BACKOFF_CAP`.

### Memcached

| Variable | Available values / format | Default |
|---|---|---|
| `MEMCACHED_HOST` | Hostname or IP | `127.0.0.1` |
| `MEMCACHED_PORT` | Integer | `11211` |
| `MEMCACHED_USERNAME` | String or `null` | `null` |
| `MEMCACHED_PASSWORD` | String or `null` | `null` |
| `MEMCACHED_PERSISTENT_ID` | String or `null` | `null` |

For either service, do not expose unauthenticated Redis or Memcached ports to the public internet.

## 10. Filesystem and attachments

### Configured filesystem disks

| `FILESYSTEM_DISK` | Behavior |
|---|---|
| `local` | Private application storage |
| `public` | Public local storage |
| `s3` | Amazon S3 or compatible object storage |

The project defines all three disks in `config/filesystems.php`.

### Storage variables

| Variable | Available values | Default | Description |
|---|---|---|---|
| `FILESYSTEM_DISK` | `local`, `public`, `s3` | `local` | Default Laravel filesystem disk. |
| `ATTACHMENT_STORAGE_MODE` | `LOCAL`, `S3` | `LOCAL` | Fuyutsuki attachment storage selector. |

`ATTACHMENT_STORAGE_MODE` is a Fuyutsuki-specific setting. Its implementation normalizes case and maps:

- `LOCAL` to Laravel's `public` disk.
- `S3` to Laravel's `s3` disk.

Unrecognized values cause a configuration exception.

### Local attachment storage

When `ATTACHMENT_STORAGE_MODE=LOCAL`, attachments use `storage/app/public`.

Run `php artisan storage:link` when the web application needs public URLs for these files.

Do not use this storage location for private documents, confidential exports, or other files requiring authorization-controlled downloads.

### S3 configuration

| Variable | Available values / format | Default | Description |
|---|---|---|---|
| `AWS_ACCESS_KEY_ID` | Credential string | Empty | Access key when required. |
| `AWS_SECRET_ACCESS_KEY` | Credential string | Empty | Secret key when required. |
| `AWS_DEFAULT_REGION` | Region identifier, e.g. `us-east-1`, `ap-southeast-1` | `us-east-1` | S3 region. |
| `AWS_BUCKET` | Bucket name | Empty | Target bucket. |
| `AWS_URL` | Complete HTTP(S) URL | Empty | Custom object URL or CDN base. |
| `AWS_ENDPOINT` | Complete HTTP(S) URL | Empty | S3-compatible endpoint. |
| `AWS_USE_PATH_STYLE_ENDPOINT` | `true`, `false` | `false` | Uses path-style rather than virtual-hosted-style addressing. |

Use platform-managed credentials or workload identity where supported.

The application must have sufficient bucket permissions for its upload, retrieval, and deletion operations.

Public branding images may require public-read access or a CDN configuration. For cross-origin branding URLs, configure the bucket or CDN to allow GET requests from the application origin so the image editor can load them. Keep private attachments in private storage and deliver them through authorized application endpoints.

## 11. Mail configuration

### Available mailers

| `MAIL_MAILER` | Description | Additional requirements |
|---|---|---|
| `log` | Writes mail contents to logs | Development/testing |
| `array` | Holds messages in memory | Automated testing |
| `smtp` | Sends mail over SMTP | Reachable SMTP server |
| `sendmail` | Uses a local sendmail executable | Installed mail transport agent |
| `ses` | Amazon SES transport | AWS integration |
| `postmark` | Postmark transport | Postmark integration |
| `resend` | Resend transport | Resend integration |
| `failover` | Attempts configured mailers in sequence | Working underlying mailers |
| `roundrobin` | Distributes messages among configured mailers | Working underlying mailers |

These mailers are declared in `config/mail.php`. Provider-based mailers may require additional dependencies and credentials.

### Mail variables

| Variable | Available values / format | Default | Description |
|---|---|---|---|
| `MAIL_MAILER` | Configured mailer name | `log` | Default mail delivery transport. |
| `MAIL_SCHEME` | `null`, `smtp`, `smtps` | `null` | SMTP transport scheme. |
| `MAIL_HOST` | Hostname or IP | `127.0.0.1` | SMTP server address. |
| `MAIL_PORT` | Integer; typically `25`, `465`, `587`, `1025`, `2525` | `2525` | SMTP server port. |
| `MAIL_USERNAME` | String or `null` | `null` | SMTP account username. |
| `MAIL_PASSWORD` | String or `null` | `null` | SMTP account password. |
| `MAIL_FROM_ADDRESS` | Valid email address | `hello@example.com` | Default sender email. |
| `MAIL_FROM_NAME` | Sender name | `${APP_NAME}` | Default sender display name. |
| `MAIL_URL` | SMTP connection URL | Not set | Optional combined transport configuration. |
| `MAIL_EHLO_DOMAIN` | Valid hostname | Derived from `APP_URL` | SMTP EHLO/HELO identity. |
| `MAIL_SENDMAIL_PATH` | Executable and arguments | `/usr/sbin/sendmail -bs -i` | Sendmail execution command. |
| `MAIL_LOG_CHANNEL` | Configured log channel | Not set | Channel used by the log mailer. |

### SMTP security

For production SMTP:

- Use a reputable mail delivery provider and verified sender domain.
- Configure TLS using provider-supported settings.
- Use secret-managed SMTP credentials.
- Verify SPF, DKIM, and DMARC for the sender domain.
- Avoid logging sensitive authentication or account-recovery messages.
- Never use a development-only transport as the application's production delivery path.

**Caution:** The configured `failover` mailer falls back from `smtp` to `log`. This is not an appropriate substitute for guaranteed production delivery of security-critical emails. Review the failover chain before enabling it.

### Dashboard precedence

The current application configuration provides:

| Dashboard setting | Current behavior |
|---|---|
| General → Display name | Overrides the application display name in settings-driven UI locations. |
| Notifications → Sender name | Overrides the sender display name for application mail through the mailer configuration hook. |
| Notifications → Reply-to | Applies the configured application mail reply-to address. |
| SMTP → Enabled and SMTP details | Not verified as implemented in the reviewed `main` branch. |

Do not treat dashboard SMTP overrides as active until the corresponding settings registry, validation, mail configuration application logic, and tests exist.

## 12. Audit and security retention

| Variable | Available values / format | Default | Description |
|---|---|---|---|
| `AUDIT_RETENTION_DAYS` | Positive integer | `365` | Retention for general activity logs. |
| `AUDIT_SECURITY_RETENTION_DAYS` | Positive integer | `730` | Retention for security activity logs. |
| `ACTIVITY_LOGGER_ENABLED` | `true`, `false` | `true` fallback | Enables or disables the configured activity logger. |
| `ACTIVITY_LOGGER_TABLE_NAME` | Database table name | `activity_log` | Activity log storage table. |
| `ACTIVITY_LOGGER_DB_CONNECTION` | Configured database connection | Default database | Optional audit database connection. |

Fuyutsuki's `audit:prune` command applies the configured retention periods.

The implementation enforces a minimum of one day for general retention, and security retention cannot be shorter than general retention.

**Important:** Changing retention values does not immediately purge old records. The pruning command must execute, usually through a scheduler or an explicit administrative operation.

Do not disable security audit logging as a routine performance optimization.

## 13. Frontend and deployment configuration

| Variable | Available values / format | Default | Description |
|---|---|---|---|
| `VITE_APP_NAME` | Application name string | `${APP_NAME}` | Frontend build-time application name. |

Variables prefixed with `VITE_` may be exposed to frontend code through Vite. Never place credentials, tokens, private API secrets, or encryption keys in frontend environment variables.

Changing `VITE_APP_NAME` requires rebuilding frontend assets to update compiled values.

### Deployment-specific variables requiring verification

The following variables appear in the proposed documentation but are not confirmed as active on the reviewed repository branch.

| Variable | Proposed values | Status |
|---|---|---|
| `ERROR_CODE_PREFIX` | Prefix string, e.g. `FUY-` | Verify the error-code generator before documenting as supported. |
| `APP_BIND_ADDRESS` | IP address such as `127.0.0.1` or `0.0.0.0` | Only applicable if the deployment tooling consumes it. |
| `POSTGRES_ADMIN_PASSWORD` | Secret string | Only applicable if a Compose or deployment bootstrap defines it. |

These values should not be presented as required configuration until their backend consumers or deployment definitions are confirmed.

## 14. Recommended environment profiles

| Setting | Local development | Production |
|---|---|---|
| `APP_ENV` | `local` | `production` |
| `APP_DEBUG` | `true` | `false` |
| `APP_URL` | `http://localhost:8000` | Public HTTPS domain |
| `DB_CONNECTION` | `sqlite` | `pgsql` |
| `SESSION_DRIVER` | `database` | `database` |
| `CACHE_STORE` | `database` | `database` initially; Redis when justified |
| `QUEUE_CONNECTION` | `database` | `database` with managed worker |
| `LOG_CHANNEL` | `stack` | `stderr` for containers |
| `LOG_LEVEL` | `debug` | `warning` or `info` |
| `MAIL_MAILER` | `log` or local `smtp` | Properly configured SMTP/provider |
| `FILESYSTEM_DISK` | `local` | `local` or `s3` |
| `ATTACHMENT_STORAGE_MODE` | `LOCAL` | `LOCAL` or `S3` |
| `SESSION_SECURE_COOKIE` | `null` for local HTTP | `true` |

These are recommended deployment profiles, not hardcoded application modes.

## 15. Configuration changes and deployment safety

### Local initialization

For a new development installation:

1. Copy `.env.example` to `.env`.
2. Configure the database connection.
3. Generate `APP_KEY`.
4. Create the SQLite database file if using SQLite.
5. Run Laravel migrations.
6. Verify database, sessions, and mail settings.
7. Start the application.

### Production deployment

Before deploying:

1. Supply secrets through the deployment platform.
2. Ensure `APP_ENV=production` and `APP_DEBUG=false`.
3. Configure the production HTTPS URL.
4. Validate reverse proxy and session-cookie security.
5. Validate database and storage connectivity.
6. Ensure migrations are applied.
7. Start and supervise queue workers when asynchronous queues are configured.
8. Apply configuration caching during the deployment process.
9. Perform health checks and verify logging.

After changing environment-backed Laravel configuration, rebuild or refresh the cached configuration as appropriate:

- `php artisan config:clear` — removes cached configuration.
- `php artisan config:cache` — generates a new cached configuration for deployment.

Restart relevant long-running processes, including queue workers, when their configuration changes.

Frontend build-time variables require a frontend rebuild.

### Secret rotation

For credentials such as database passwords and SMTP credentials, coordinate changes with the associated service.

For `APP_KEY`, use a documented rotation procedure. Rotating it without preserving the required previous keys can invalidate encrypted application data.

Do not commit `.env`, production credentials, private certificates, or database connection strings containing secrets to the Git repository.

## 16. Configuration ownership and precedence

Fuyutsuki uses three configuration layers.

| Layer | Responsibility | Example |
|---|---|---|
| Deployment environment | Infrastructure, credentials, encryption, service connections | `APP_KEY`, `DB_HOST`, `MAIL_PASSWORD` |
| Laravel configuration | Framework behavior and configured defaults | Session driver, cache store, logging |
| Fuyutsuki dashboard | User-facing, policy, and operational application settings | Display name, session idle timeout, notification sender |

The application dashboard does not automatically override all environment values. Precedence exists only where application code explicitly implements it.

Environment-backed configuration must remain the source of truth for infrastructure connections and secrets unless a deliberate, secure configuration architecture is implemented.

For related details, see [application configuration](application-configuration.md) and the canonical [`.env.example`](../.env.example).

---

**Maintenance policy:** Whenever a new environment variable is introduced, the same change should update its configuration consumer, `.env.example` where appropriate, this documentation, and relevant automated tests. Unsupported or planned variables must not be documented as functioning production options.
