#!/usr/bin/env bash
set -Eeuo pipefail

# Run from backend/: ./scripts/backup-postgres.sh
umask 077
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if [[ ! -f .env ]]; then
  echo "Missing backend/.env. Copy .env.example and configure secrets first." >&2
  exit 1
fi

BACKUP_DIR="${BACKUP_DIR:-$ROOT_DIR/backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
tmp_file="$BACKUP_DIR/.ralpha-$timestamp.dump.tmp"
final_file="$BACKUP_DIR/ralpha-$timestamp.dump"
trap 'rm -f "$tmp_file"' EXIT

docker compose exec -T db sh -ec 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$tmp_file"
test -s "$tmp_file"
docker compose exec -T db pg_restore --list < "$tmp_file" >/dev/null
chmod 600 "$tmp_file"
mv "$tmp_file" "$final_file"
trap - EXIT

find "$BACKUP_DIR" -maxdepth 1 -type f -name 'ralpha-*.dump' -mtime "+$RETENTION_DAYS" -delete
printf 'Verified PostgreSQL backup: %s\n' "$final_file"
printf 'Copy this backup to encrypted off-site storage. Local copies alone are not disaster recovery.\n'
