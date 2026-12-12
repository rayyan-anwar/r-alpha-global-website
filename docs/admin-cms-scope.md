# R-Alpha admin CMS scope and current state

Last reconciled: 12 December 2026.

## Implemented in source

- Protected administrator login, HttpOnly session cookies, signed CSRF checks, short-lived sessions and logout.
- TOTP MFA enrollment/verification, encrypted MFA secrets, hashed one-time recovery codes and replay protection.
- Role-based authorization for Super Admin, Website Admin, Product Admin, Content Editor, HR Admin, Media Admin and Analyst.
- Dashboard navigation filtered by role, current session identity, MFA status and sign-out.
- Venture records and lifecycle updates with audit events.
- Page records, section create/edit/delete/reorder/visibility, page publish/archive, revision history and restore.
- Private builder content preview showing visible sections and their current order. This is a content preview, not a pixel-identical rendering of the public template.
- Editorial drafts, edit, publish/archive, scheduling and revision history/restore.
- Contact inquiry inbox and workflow status.
- User/role management and read-only audit log viewer.
- Media inventory UI and protected file retrieval. Production upload remains disabled until private persistent object storage, malware scanning/quarantine, retention and access logging are in place.

## Production database checkpoint

- Neon project: `r-alpha-website`, branch: `production`.
- Migration head observed: `0010_content_scheduling`.
- Tables observed: users, roles, admin_sessions, audit_logs, ventures, pages, page_sections, page_revisions, content_entries, content_revisions, contact_inquiries, media_assets and login_attempts.
- Eight venture records exist.
- No user/admin account currently exists; the first owner-controlled administrator must be provisioned through the protected Render environment.
- No CMS pages or editorial entries currently exist in the database. The public website's existing corporate pages remain separately implemented in Next.js.

## Remaining operational gates

1. Bootstrap the first administrator using `backend/scripts/bootstrap_admin.py` from Render's protected shell with an owner-controlled email and strong unique password. Never put credentials in Git, chat or frontend environment variables.
2. Sign in, enroll MFA immediately, store recovery codes offline and test role boundaries, CSRF, session expiry/revocation and logout through the Vercel same-origin proxy.
3. Confirm the exact production secret values and allowed origins in the host dashboard without disclosing them. The Render service health-check path is currently blank and should be set to `/ready`.
4. Verify contact form submission and inbox status changes end-to-end. SMTP is not configured; email notification is not available.
5. Keep media uploads disabled until private durable storage and scanning safeguards exist.
6. Configure backups, off-site retention, alerting and a successful isolated restore drill.

## Acceptance rule

Source code and automated CI do not prove the production account, cookies, database writes, media storage, backups or operations are working. Record live evidence for each gate before calling the CMS production-ready.
