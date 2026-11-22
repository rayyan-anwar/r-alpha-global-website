# Media management readiness

## Implemented in the repository

- Authenticated media list/search with pagination.
- Upload endpoint restricted to Super Admin, Website Admin and Media Admin.
- 10 MB upload limit enforced while reading the request stream.
- PNG, JPEG, WebP and PDF allow-list; server-side file-signature detection and extension/MIME consistency checks.
- UUID-generated storage keys, atomic local writes, private storage outside the public web root.
- Authenticated file preview/download endpoint; PDF is delivered as attachment.
- Alt text and caption metadata updates.
- Soft deletion and audit events.
- Database metadata migration and regression tests for file validation.
- Admin media page connected to the API through the cookie-session and CSRF-aware request client.

## Current limitations and release gates

- Local filesystem storage is for development only. Production requires private S3-compatible storage, encryption at rest, lifecycle/retention policies and tested backup/restore.
- Malware scanning or quarantine is not integrated. Do not allow untrusted public uploads until this is provided.
- Storage cleanup for soft-deleted assets and orphaned files needs a scheduled, observable job.
- End-to-end tests must verify role restrictions, CSRF enforcement, upload rejection, database/storage failures and file delivery.
- Reverse proxy request-body limits should be configured to match the 10 MB application limit.
- Verify preview behavior when frontend and API use different HTTPS origins and cookie SameSite settings.

Never serve uploaded HTML or SVG. The API deliberately excludes both.
