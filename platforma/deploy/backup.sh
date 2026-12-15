#!/bin/sh
# Har 24 soatda: pg_dump (custom format) va uploads arxivi. Eski nusxalar KEEP_DAYS dan keyin o'chiriladi.
set -eu
mkdir -p /backups
while true; do
  ts=$(date +%Y%m%d-%H%M)
  pg_dump -Fc -f "/backups/db-$ts.dump" && echo "[$(date)] db-$ts.dump tayyor" || echo "[$(date)] pg_dump XATO"
  tar -czf "/backups/uploads-$ts.tar.gz" -C /storage uploads 2>/dev/null && echo "[$(date)] uploads-$ts.tar.gz tayyor" || true
  find /backups -type f -mtime +"${KEEP_DAYS:-14}" -delete
  sleep 86400
done
