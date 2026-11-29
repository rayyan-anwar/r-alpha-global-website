# Final launch checklist

## Latest verified CI

- [x] Frontend lint, route/profile verification, TypeScript typecheck and production build
- [x] Backend tests and database migration verification
- [x] Chromium, Firefox and WebKit browser smoke tests
- [x] Automated desktop/mobile viewport checks
- [x] Automated accessibility smoke tests

Latest successful Website CI: [run 46110157275](https://github.com/rayyan-anwar/r-alpha-global-website/actions/runs/46110157275), commit `29d039057d8a0ac06a9dc82cc2d88a664f9f4b60`. This verifies that commit in CI, not a live deployment.

## Budget constraint

Owner budget is **₹0**. Launch work must use free tiers, existing accounts/domain, open-source tools and free alternatives only. Do not provision, upgrade, or use resources that may incur charges without explicit owner approval. If a free tier is unavailable, sleeps, has a limitation, or is unsuitable, document the constraint and find another free option; do not incur spend.

## Deferred integrations

- Shopify: intentionally deferred until owner explicitly requests connection; not a release dependency.
- Figma: master design file created; editable screen build remains pending due connected Starter plan MCP tool-call limit.
- Vercel: access authorization is required before project inspection and deployment.
- Carryo/Adalo/Zite are not used as parallel hosts for this existing Next.js app; avoid duplicating systems.

## Public frontend launch

- [ ] Confirm free hosting plan and Next.js compatibility
- [ ] Import/connect GitHub repo and authorize deployment
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the exact HTTPS URL
- [ ] Deploy and record URL, commit SHA and build log
- [ ] Verify HTTPS, homepage, all public routes, navigation, theme, footer, privacy/terms and 404
- [ ] Verify mobile and desktop on actual devices
- [ ] Keep contact form visibly unconfigured until real API/email delivery is configured; do not imply enquiries are delivered
- [ ] Keep admin/CMS and media-upload functions out of public production use until security gates are complete

## Backend and database (only if a viable free tier exists)

- [ ] Find free Python/FastAPI hosting and managed PostgreSQL options; confirm limits and sleeping behavior
- [ ] Provision only after confirming the service is free and no billing commitment is required
- [ ] Configure production secrets (JWT, MFA encryption, database credentials and allowed origins) using managed secrets
- [ ] Configure `APP_ENV=production`, secure cookies, tested SameSite policy, exact CORS allow-list and trusted proxy
- [ ] Apply Alembic migrations and verify `/health` and `/ready`
- [ ] Configure frontend API URL and verify cookie/CORS relationship
- [ ] Bootstrap first admin using a one-time secret outside Git/chat
- [ ] Verify contact form creates records and authorized inbox can view/status-update them
- [ ] Verify login/logout, MFA, recovery, expiry, revocation and CSRF
- [ ] Test RBAC for sensitive routes

## Contact delivery

- [x] Contact form UI and API structure exist
- [ ] Configure free-tier email delivery, if a provider offers a suitable free tier
- [ ] If email integration cannot be configured, preserve a clear no-loss fallback (mailto/manual contact) and make delivery status explicit
- [ ] Test enquiry end-to-end on the live website
- [ ] Spam protection and rate limiting

## Production safety and operations

- [ ] Dependency, secret, container and static security scans; review findings
- [ ] Private persistent object storage for media; uploads disabled until scanning/quarantine and access controls exist
- [ ] Automated database backups, retention, off-site copy and alerts (free-tier feasibility check)
- [ ] Restore a backup to an isolated database and verify key records
- [ ] Uptime/error/security monitoring, log retention and incident plan (free-tier feasibility check)
- [ ] Independent security review
- [ ] Privacy/legal/content review

## Quality and accessibility

- [x] Automated accessibility smoke tests
- [ ] Manual keyboard and screen-reader review
- [ ] Verify focus states, contrast, alt text, headings and reduced-motion
- [ ] Physical phone/tablet visual QA across common browsers
- [ ] Lighthouse/Core Web Vitals and image/bundle review
- [ ] Confirm public links, form errors, loading states and error pages

## Content and software launch

- [ ] Confirm venture descriptions/statuses with owner
- [ ] Verify news/editorial publishing, scheduling and rollback in staging
- [ ] Add actual app launch URLs only after deployment and smoke tests
- [ ] SEO titles/descriptions, canonical URL and indexing checks
- [ ] Final public route/link QA

## Release approval

Launch only after critical gates are verified and evidence recorded. Record deployment SHA, operator, date, environment, test results, backup/restore evidence, unresolved issues and rollback plan. Never commit production secrets or shared/default admin credentials.

## Verified live account state (2026-11-29)

- [x] Vercel team authorization completed; project access verified.
- [x] Vercel project exists: `r-alpha-global-website` (Next.js).
- [x] Latest production deployment record is `READY` for commit `8823c9a3c340c1b3ca7969a5d36d902b71ce02ee`.
- [x] Project's `r-alpha-global-website.vercel.app` domain is verified and attached.
- [ ] Public visitor access is not verified: Vercel SSO protection is enabled for all deployments except custom domains. Do not weaken this protection blindly; attach and verify the owner's existing domain first.
- [ ] Vercel project environment-variable list is empty; `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_API_BASE_URL` are not configured.
- [ ] Render workspace inspection found no web services and no PostgreSQL instances. No backend or production database is currently provisioned.
- [ ] Owner's existing custom domain name is still needed before it can be attached and DNS instructions can be prepared.
- [ ] Contact submission cannot be considered delivered until a production API/database and an explicit delivery channel are configured and tested.
- [ ] Admin sign-in/CMS cannot be considered operational until the backend/database are deployed, migrations run, first admin is securely bootstrapped and MFA is verified.

These are account-state observations, not proof of successful public browsing, API delivery, database persistence, or end-to-end production QA. No paid resource was created or upgraded.
