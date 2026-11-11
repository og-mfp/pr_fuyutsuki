#!/bin/sh
set -eu

: "${DB_USERNAME:?DB_USERNAME is required for the application role}"
: "${DB_PASSWORD:?DB_PASSWORD is required for the application role}"
: "${POSTGRES_DB:?POSTGRES_DB is required}"

psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
    --set=app_user="$DB_USERNAME" \
    --set=app_password="$DB_PASSWORD" \
    --set=app_database="$POSTGRES_DB" <<'SQL'
SELECT format('CREATE ROLE %I LOGIN PASSWORD %L', :'app_user', :'app_password') \gexec
SELECT format('GRANT CONNECT, CREATE, TEMPORARY ON DATABASE %I TO %I', :'app_database', :'app_user') \gexec
SELECT format('ALTER DATABASE %I OWNER TO %I', :'app_database', :'app_user') \gexec
SQL
