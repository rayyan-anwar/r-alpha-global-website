# Admin CMS foundation

## Current implementation
- Dashboard navigation preview
- Page inventory preview
- Venture inventory preview
- Media library placeholder
- FastAPI service skeleton and health endpoint

## Required before real administration
- Authentication with secure password hashing and MFA
- Server-side role-based authorization on every admin API
- Database models and Alembic migrations
- CSRF protection for cookie-authenticated mutations
- Rate limits, audit logs and session revocation
- Upload allowlists, size limits, malware scanning and private storage
- Draft, review, publish, scheduled publish and revision rollback
- Automated security and authorization tests

The current `/admin` routes are previews, not protected admin functionality. Do not expose them as production admin tools until authentication and authorization are implemented.


## Editorial revision history

The backend now stores content-entry snapshots in `content_revisions`. Revision capture occurs before editorial updates, publishing and archiving. Administrators can list a bounded history and restore a revision, with a snapshot of the current entry captured before restore. Restore is restricted to Super Admin and Website Admin, audited, and returns HTTP 409 if the restored slug conflicts with another entry. This is a backend capability only; the admin UI must still expose history/restore controls and staging tests must verify the workflow end-to-end.
