#!/bin/sh
set -eu

if [ "${APP_ENV:-production}" = "production" ]; then
    [ "${APP_DEBUG:-false}" = "false" ] || { echo 'APP_DEBUG must be false in production' >&2; exit 1; }
    [ -n "${APP_KEY:-}" ] || { echo 'APP_KEY must be set persistently' >&2; exit 1; }
    [ -n "${DB_HOST:-}" ] || { echo 'DB_HOST must be configured' >&2; exit 1; }
    [ "${DB_CONNECTION:-pgsql}" = "pgsql" ] || { echo 'Production deployment requires PostgreSQL' >&2; exit 1; }
fi

mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs storage/app/private storage/app/public bootstrap/cache
if [ ! -e public/storage ] && [ ! -L public/storage ]; then
    ln -s ../storage/app/public public/storage
fi
chown -R app:app storage bootstrap/cache
exec "$@"
