# Media management readiness and implementation plan

## Current state

The admin media route is a capability preview. It does **not** accept files or store assets. Do not describe media uploads as operational until the backend, storage, permissions and test coverage are in place.

## Target workflow

1. An authorized media/admin user selects an asset and supplies title, alt text, caption and optional tags.
2. The server validates the user permission, upload size, extension allow-list, declared MIME type and file signature. Never trust browser-provided MIME or filename.
3. Generate a random storage key; preserve the original filename only as sanitized display metadata.
4. Store privately by default. Public delivery should use a controlled public asset path or CDN policy only for assets explicitly approved for public use.
5. Record metadata and storage key in the database; log create/update/delete actions to the admin audit stream.
6. The UI returns a success state only after storage and metadata commit. If metadata fails after storage, remove the orphan object; if storage fails, do not create metadata.
7. Provide searchable list, filters, pagination, preview, metadata edit, reference/usage list and soft-delete/restore. Prevent deleting assets still referenced by published content unless references are migrated or removal is explicitly approved.

## Security baseline

- Allow-list formats and verify content signatures; start with JPEG, PNG, WebP and PDF. Avoid SVG uploads until a sanitization policy is implemented.
- Configure explicit maximum file size, per-user rate limits and quotas; never buffer unbounded uploads in memory.
- Use generated opaque object keys, private buckets, least-privilege storage credentials and server-side encryption.
- Strip image EXIF metadata on derived/public images when it may contain personal or location data.
- Reject path traversal, double extensions, malformed files, unsupported MIME, archive files and executable content.
- Use CSRF protections for cookie-authenticated mutating routes; require role checks and audit events.
- Keep upload/storage credentials out of frontend code and repository.
- Add malware scanning or a quarantine workflow before public release if uploads can come from untrusted users.

## Storage contract

Development: isolated local media directory mounted as a persistent volume, outside the source tree and served only through controlled API routes.

Production: private S3-compatible bucket, server-side encryption, least-privilege IAM, lifecycle/retention policy and optional CDN delivery for explicitly public assets. Storage abstraction should avoid coupling API routes to one provider.

## Minimum metadata

- ID, opaque storage key, original display name, title, alt text, caption, tags
- MIME type determined from inspected content, byte size, checksum, dimensions/page count where applicable
- created/updated timestamps, creator, visibility and status (quarantined/ready/archived)
- references to content/page IDs, not arbitrary free-form usage claims

## Acceptance gates

- Upload endpoint requires an authenticated role permitted for media operations.
- Valid files upload and are retrievable according to visibility policy.
- Invalid signatures, unsupported types, oversize files, traversal names and unauthenticated requests are rejected.
- Upload and metadata failures clean up orphaned objects.
- List endpoint has bounded pagination and filtering.
- Update/delete actions are audited; referenced assets cannot be accidentally hard-deleted.
- Tests cover allowed formats, rejection cases, permission failures, cleanup paths and storage adapter failures.
- Verify on staging before enabling production uploads.
