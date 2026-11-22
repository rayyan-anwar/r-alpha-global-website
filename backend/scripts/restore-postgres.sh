#!/usr/bin/env bash
set -Eeuo pipefail

# Destructive operation. Run from backend/ after reviewing the target database.
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if [[ "${RESTORE_CONFIRM:-}" != "YES" ]]; then
  echo "Refusing restore. Set RESTORE_CONFIRM=YES after verifying the target database." >&2
  exit 1
fi
if [[ $# -ne 1 || ! -f "$1" ]]; then
  echo "Usage: RESTORE_CONFIRM=YES ./scripts/restore-postgres.sh /absolute/path/to/ralpha.dump" >&2
  exit 1
fi

backup_file="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
docker compose exec -T db pg_restore --list < "$backup_file" >/dev/null

echo "Restoring into the database configured by backend/.env. Existing objects may be replaced."
docker compose exec -T db pg_restore -U "${POSTGRES_USER:-ralpha_app}" -d "${POSTGRES_DB:-ralpha}" --clean --if-exists --no-owner --no-privileges < "$backup_file"
echo "Restore command completed. Run application smoke tests and verify record counts before reopening writes."
