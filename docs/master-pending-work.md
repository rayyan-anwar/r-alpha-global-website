# R-Alpha Website — Master Pending Work & Release Gate

Last reconciled: 12 December 2026.

## Current code and hosting state

- Repository: `rayyan-anwar/r-alpha-global-website`, branch `main`.
- Public website: https://r-alpha-global-website.vercel.app
- Vercel project: `r-alpha-global-website`; latest previously verified deployment for commit `6e2aed391062949ed9b77a301b3f29b4345be1d9` reached READY.
- Render API: https://r-alpha-api.onrender.com, service `srv-dca42tjrjlhs738o9lv0`, Free plan, auto-deploy disabled, latest observed service deploy live.
- Neon project: `r-alpha-website`, production branch `br-round-silence-bizw74f0`; migration head `0010_content_scheduling`.
- Current source changes after the last READY frontend deployment add the website search directory, CMS content preview and role-aware admin workspace/mobile controls. They require their own CI and Vercel release verification.

## Implemented in source

- [x] Separate public corporate pages and venture profiles.
- [x] Exact Unicode `♾️` brand mark across homepage, navigation and footer; blocking entry overlay removed.
- [x] Twenty appearance themes, custom appearance controls and optional motion/effects.
- [x] Viewport-fixed Style/3D controls with activity-based auto-hide; mobile placement adjusted to left thumb-safe corner and safe-area inset.
- [x] Mobile browser test for appearance-control placement and feedback separation.
- [x] Private admin login, role-aware workspace, session identity, MFA status and sign-out.
- [x] Admin pages/sections, section ordering/visibility, page revisions and restore.
- [x] Private content preview in the page builder (content/order preview, not pixel-identical public rendering).
- [x] Editorial draft/edit/publish/archive/schedule/revision workflow.
- [x] Venture manager, contact inbox, user/role manager and audit logs.
- [x] Media inventory; production uploads fail closed until secure persistent storage and scanning are configured.
- [x] Lightweight client-side search across the public destination directory.
- [x] Phased feature plan and reconciled CMS documentation.

## Latest verified database facts

Read-only checks against the Neon production branch on 12 December 2026:
- Migration head: `0010_content_scheduling`.
- Seven configured role definitions.
- Eight venture records.
- Zero user accounts, so no production administrator has been bootstrapped.
- Zero CMS page records and zero editorial content records. Existing public Next.js pages are not stored in the CMS.
- Required CMS/auth/contact/media tables exist.

Do not create a default administrator or invent credentials. The first administrator must be created by the owner through the protected Render shell using `backend/scripts/bootstrap_admin.py`.

## Latest CI and release verification

The previously verified source commit `6e2aed391062949ed9b77a301b3f29b4345be1d9` passed all six Website CI jobs and its Vercel production deployment reached READY. Subsequent changes to search and the CMS preview are not covered by that run. Update this section only after the latest commit has a fully successful CI run and READY deployment.

## Owner/provider actions still required

1. Bootstrap the first owner-controlled administrator via Render protected shell. Use a unique email/password, enroll TOTP MFA immediately and store recovery codes offline.
2. Review production JWT and MFA encryption keys, exact `ALLOWED_ORIGINS`, secure cookie and SameSite settings in Render. Never disclose secret values.
3. Set Render service health-check path to `/ready`. The current service setting is blank; do not confuse a successful process startup with a configured provider health check.
4. Verify the live `/health` and `/ready` endpoints and the Vercel same-origin API proxy. Browser-level login, CSRF, logout, MFA, expiry/revocation and role tests require the first admin account.
5. Verify one controlled contact submission is stored and visible in the admin inbox. SMTP is not configured, so email notifications are unavailable.
6. Keep production media uploads disabled until private persistent object storage, malware scanning/quarantine, retention and access logging are configured.
7. Configure automated backups, off-site retention, alerts and complete an isolated restore drill.
8. Configure uptime/error/security monitoring, trusted-proxy review and incident response.
9. Complete physical-device visual QA, manual keyboard/screen-reader/contrast checks, Core Web Vitals, privacy/legal review and independent security assessment.

## Features intentionally gated or deferred

- AI assistant: requires approved R-Alpha knowledge sources, privacy/abuse controls and a funded provider/API configuration. Do not hard-code a key or imply an AI service is live.
- Multilingual UI: English is the current source language; Hindi should be added with reviewed translations, not machine-generated placeholder copy.
- Production media upload: disabled pending storage and scanning controls.
- Additional 3D experiences: existing homepage 3D experience remains optional; expand only after performance testing. Do not make WebGL a dependency for core navigation.
- SMTP alerts, paid hosting upgrades, paid SaaS and new domains: not configured or authorized by this plan.
- Shopify remains deferred; Adalo/Carryo/Zite are not parallel hosts for this Next.js codebase. CampusPulse's Supabase project must not be connected to this website.

## Release decision

The public frontend and backend are deployed, but the latest search/CMS-preview batch still needs CI and deployment confirmation. The CMS is not operational for owner administration until the first administrator is securely provisioned and live authentication is tested. Do not describe the whole website as fully launch-approved until all owner/provider, security, backup, accessibility and live acceptance gates above are evidenced.
