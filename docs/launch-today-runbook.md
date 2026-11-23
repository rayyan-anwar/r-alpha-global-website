# R-Alpha Public Preview Launch Runbook

This runbook is for a **public website preview**, not production approval for the admin CMS.

## Launch scope
- Public frontend pages only.
- CMS/admin, media uploads and contact API are considered unavailable unless separately deployed, configured and tested.
- Use a free provider-issued HTTPS subdomain; no custom domain purchase is required.

## Frontend deployment (Vercel candidate)
1. Sign in to Vercel and import `rayyan-anwar/r-alpha-global-website` from GitHub.
2. Select the repository root as the project root.
3. Framework preset: Next.js. Build command: `npm run build`. Install command: `npm install`.
4. Add environment variable `NEXT_PUBLIC_SITE_URL` after the provider assigns the deployment hostname. Use the exact HTTPS URL.
5. Leave `NEXT_PUBLIC_API_BASE_URL` unset for a frontend-only preview until a compatible, secured backend has been deployed. This means contact form submissions will show an unconfigured message and must not be advertised as working.
6. Deploy and wait for the provider's build result. Resolve any build failure before proceeding.
7. Open the assigned URL on mobile and desktop and check homepage, venture pages, navigation, theme switch, footer links, privacy/terms pages, and contact form's unconfigured state.
8. Confirm the deployed URL is public and HTTPS. Save the URL and commit SHA in the launch record.

## Frontend-only preview acceptance
- Build succeeded on the deployment provider.
- HTTPS is active.
- Homepage and all linked public routes load without 404/500.
- Mobile navigation and theme switch work.
- No secrets or private admin paths exposed.
- Contact form clearly reports that the service is not configured and does not falsely report sending.
- Public venture pages accurately state that ventures are planned/in-development as applicable.

## Do not enable production CMS
Do not deploy or enable admin CMS/media upload as production until the backend, PostgreSQL, secure secrets, cookie/CSRF/CORS configuration, private persistent media storage, backups, monitoring and security review are completed and verified.

## Rollback
If the preview deployment fails acceptance, use the provider's rollback to the previous successful deployment or disable the preview. Do not expose an untested CMS/API deployment to compensate.
