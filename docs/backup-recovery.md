# PostgreSQL backup and recovery runbook

These scripts provide a repeatable local/container backup path. They do not by themselves provide a managed, off-site, encrypted or monitored backup service.

## Create a verified backup

From the `backend/` directory:

```bash
docker compose up -d db
./scripts/backup-postgres.sh
```

The script creates a PostgreSQL custom-format dump under `backend/backups/`, validates its archive index with `pg_restore --list`, restricts local permissions, and removes local dump files older than 14 days by default. Override `BACKUP_DIR` or `RETENTION_DAYS` as needed.

For an optional S3-compatible Amazon S3 destination, install and configure the AWS CLI using an IAM role or external credential provider, then set `AWS_S3_URI=s3://your-private-bucket/ralpha` in the shell before running the script. The script uploads using S3-managed AES-256 server-side encryption (`--sse AES256`). Keep the bucket private, enable versioning/object-lock as appropriate, restrict IAM access, and configure bucket lifecycle retention separately. The repository does not provision the bucket, IAM policy, schedule or alerts. A successful upload is not proof that a restore works.

## Configure scheduled GitHub Actions backup

The repository includes `.github/workflows/scheduled-database-backup.yml`. It runs daily at 20:23 UTC (02:23 IST the next day) and can also be started manually from Actions. Before enabling it, add these repository Actions secrets:

- `BACKUP_DATABASE_URL`: PostgreSQL connection URL for a backup-only user with read access to required tables.
- `BACKUP_AWS_REGION`: AWS region, e.g. `ap-south-1`.
- `BACKUP_S3_BUCKET`: private S3 bucket name (bucket name only).
- `BACKUP_AWS_ACCESS_KEY_ID` and `BACKUP_AWS_SECRET_ACCESS_KEY`: dedicated least-privilege credentials. Prefer OIDC role-based AWS authentication over long-lived keys for production; this workflow currently uses key secrets.

Optional repository Actions variable:
- `BACKUP_S3_PREFIX`: relative prefix for the backup objects.

The workflow checks all five required secrets before doing any work. If one or more are absent, it now fails visibly with the exact missing secret names and records that no backup was created. It no longer reports a green run for a skipped backup. Once configured, it checks the dump using `pg_restore --list`, creates a SHA-256 checksum, uploads both files using S3 AES-256 server-side encryption, and checks uploaded dump size. It does not verify a restore, configure S3 bucket policy/versioning/retention, or alert on missed schedules. Configure these separately and perform an isolated restore drill before relying on this as disaster recovery.

## Restore a backup

**Restore is destructive.** Confirm the target database and take a fresh backup before proceeding. Then:

```bash
RESTORE_CONFIRM=YES ./scripts/restore-postgres.sh /absolute/path/to/ralpha-YYYYMMDDTHHMMSSZ.dump
```

The script refuses to run without the explicit confirmation variable and validates the dump before issuing `pg_restore --clean --if-exists`. Review the database name and credentials in `backend/.env` first.

After restore:
1. Run `docker compose exec api alembic current` and `docker compose exec api alembic upgrade head`.
2. Check `/health`, administrator sign-in, MFA, CMS read/write, and public venture pages.
3. Verify expected record counts and audit history before restoring normal write traffic.

## Production requirements

- Send backups to a separate encrypted object-storage account or managed backup service. Do not rely on the same host or volume.
- Encrypt before off-site transfer and manage encryption keys separately from the backup destination.
- Restrict access to backup operators; log every backup, download and restore.
- Schedule backups and alert on missed or failed runs. Keep immutable/versioned copies with a retention policy.
- Include the MFA encryption key and other required secrets in a separate protected secret-recovery procedure. Losing the MFA key makes stored TOTP seeds unreadable.
- Define and test recovery-point and recovery-time objectives. Run periodic restore drills in an isolated environment.
- This repository does not yet configure cloud backup credentials, scheduling, off-site replication, encryption-at-rest policy or alerting. Do not mark production disaster recovery complete until those are deployed and a restore drill passes.
