#!/bin/sh
# Zaxiradan tiklash: ./deploy/restore.sh backups/db-YYYYMMDD-HHMM.dump [backups/uploads-YYYYMMDD-HHMM.tar.gz]
set -eu
DUMP=${1:?dump fayl ko'rsating}
docker compose stop app
docker compose exec -T db sh -c 'pg_restore --clean --if-exists -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < "$DUMP"
if [ "${2:-}" != "" ]; then docker compose run --rm -v "$(pwd)/$2:/tmp/u.tgz:ro" --entrypoint sh app -c 'tar -xzf /tmp/u.tgz -C /app/storage'; fi
docker compose start app
echo "Tiklandi."
