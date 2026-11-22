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

printf 'Verified PostgreSQL backup: %s\n' "$final_file"

# Optional off-site copy. Configure AWS credentials outside this repository.
# Example: AWS_S3_URI=s3://company-backups/ralpha
if [[ -n "${AWS_S3_URI:-}" ]]; then
  if [[ ! "$AWS_S3_URI" =~ ^s3://[A-Za-z0-9._-]+(/[A-Za-z0-9._/-]*)?$ ]]; then
    echo "AWS_S3_URI must be an s3:// bucket/prefix URI." >&2
    exit 1
  fi
  if ! command -v aws >/dev/null 2>&1; then
    echo "AWS CLI is required when AWS_S3_URI is configured." >&2
    exit 1
  fi
  destination="${AWS_S3_URI%/}/$(basename "$final_file")"
  aws s3 cp "$final_file" "$destination" --sse AES256
  printf 'Uploaded encrypted-at-rest S3 copy: %s\n' "$destination"
else
  printf 'No off-site target configured; this backup exists only on the local host.\n'
fi

find "$BACKUP_DIR" -maxdepth 1 -type f -name 'ralpha-*.dump' -mtime "+$RETENTION_DAYS" -delete
