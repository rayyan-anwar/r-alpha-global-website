# Final launch checklist

## Verified by GitHub Actions

- [x] Frontend lint, route/profile verification, TypeScript typecheck and production build
- [x] Backend tests and database migration verification
- [x] Chromium, Firefox and WebKit browser smoke tests
- [x] Automated desktop/mobile viewport checks
- [x] Automated accessibility smoke tests

Latest CI evidence: [run 46025073066](https://github.com/rayyan-anwar/r-alpha-global-website/actions/runs/46025073066), commit `9edd2192ac0de4796f76f9fc7b255f750ed4ac2d`, conclusion: success. All three jobs and their steps completed successfully. This verifies the tested commit in CI; it does not verify a live deployment or production services.

## Deferred integrations

- Shopify: intentionally deferred until the owner explicitly requests connection. It is not a release dependency.
- Figma: master design file created; editable screen build remains pending because the connected Starter plan reached its Figma MCP call limit.
- Vercel: team access approval is required before project inspection and deployment can proceed.

## Public frontend preview launch

- [ ] Confirm the selected host supports this repository's Next.js runtime and required features
- [ ] Import the GitHub repository into the hosting provider and authorize deployment
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the provider-assigned HTTPS URL
- [ ] Deploy and verify the assigned URL, TLS, navigation, all public routes and mobile layout
- [ ] Inspect the deployed site on a physical phone and desktop
- [ ] Keep the contact form visibly unconfigured until a real API endpoint is deployed; do not imply inquiries are being delivered
- [ ] Keep admin/CMS and media-upload functions out of public production use until their security gates are complete

## Required before production backend/CMS launch

- [ ] Confirm hosting for the API and persistent PostgreSQL database
- [ ] Configure production secrets (JWT, MFA encryption, database credentials and allowed origins) using managed secrets
- [ ] Configure exact CORS/Origin allow-list, secure cookies, trusted proxy and HTTPS
- [ ] Deploy staging and verify login/logout/session expiry, MFA, CSRF rejection, admin roles, CMS publishing/scheduling and revision restore end-to-end
- [ ] Configure private production media storage, encryption, malware scanning/quarantine, access controls and retention
- [ ] Configure database backups, retention and alerting; complete an isolated restore drill
- [ ] Configure uptime/error/security monitoring, log retention and incident response
- [ ] Run dependency/container security scans and review results
- [ ] Complete manual keyboard, screen-reader, contrast and reduced-motion accessibility review
- [ ] Complete performance/Core Web Vitals and image/bundle optimization review
- [ ] Complete privacy, legal and content review
- [ ] Record deployment commit, results and rollback plan; approve production launch

Do not publish shared/default admin credentials or commit production secrets, encryption keys, environment files, storage credentials or backup secrets. The CMS and media library remain development/staging foundations until these deployment and security gates are verified.
