# R-Alpha admin CMS scope and current state

**Last reconciled:** 30 December 2026  
**Production API:** https://r-alpha-api.onrender.com  
**Database:** Neon PostgreSQL, migration head `0012_seed_cace_venture`

## Implemented in source

- Protected administrator login, HttpOnly session cookies, signed CSRF checks, short-lived sessions and logout.
- TOTP MFA enrollment/verification, encrypted MFA secrets, hashed one-time recovery codes and replay protection.
- Role-based authorization for Super Admin, Website Admin, Product Admin, Content Editor, HR Admin, Media Admin and Analyst.
- Dashboard navigation filtered by role, session identity, MFA status and sign-out.
- Venture records and lifecycle updates with audit events.
- Page records, section create/edit/delete/reorder/visibility, page publish/archive, revision history and restore.
- Private builder preview showing visible sections and current order. This is a content preview, not a pixel-identical public-template renderer.
- Editorial drafts, edit, publish/archive, scheduling and revision history/restore.
- Contact inquiry inbox and workflow status.
- User/role management and read-only audit log viewer.
- Media inventory UI and protected file retrieval. Production uploads must remain disabled until private persistent storage, malware scanning/quarantine, retention and access logging are configured.

## Live production database checkpoint

Read-only Neon queries on 30 December confirmed:

- Migration version: `0012_seed_cace_venture`.
- Nine venture rows, including CACE.
- Zero user/admin accounts.
- Zero CMS page records.
- Zero editorial content entries.
- All nine venture `website_url` values are blank.

The venture website field now validates HTTP/HTTPS destinations, supports clearing a value from the admin form and renders safe external links on public venture profiles. The public destinations will remain absent until approved URLs are entered by an administrator.

## Operational gates

1. Bootstrap the first administrator using `backend/scripts/bootstrap_admin.py` through the protected Render shell. Use owner-controlled credentials and never put them in Git, chat or frontend environment variables.
2. Sign in, enroll MFA immediately, store recovery codes offline and test role boundaries, CSRF, session expiry/revocation and logout through the Vercel same-origin proxy.
3. Verify exact production secret values and allowed origins in the host dashboard without disclosing them. Render's provider health-check path is blank; set it to `/ready`.
4. Verify contact submission and inbox status changes. SMTP delivery is not confirmed configured.
5. Keep media uploads disabled until private durable storage and scanning safeguards exist.
6. Configure off-site backups and retention, then complete a successful isolated restore drill.
7. Enable main-branch protection requiring PR review and successful CI checks. GitHub currently reports `main.protected=false`.

## Acceptance rule

Passing CI and a READY deployment do not prove that the production admin account, cookies, database writes, media storage, backups or operations are working. Record live evidence for each gate before calling the CMS production-ready.
