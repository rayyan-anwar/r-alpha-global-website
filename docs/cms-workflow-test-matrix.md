# CMS workflow test matrix

Use this matrix for a staging acceptance pass. API/schema tests do not replace real browser workflow tests. Record the test date, environment, operator and result before enabling public CMS operations.

## Page workflow

| Scenario | Expected result | Evidence |
|---|---|---|
| Create page with valid slug/title | Page created as draft; audit record exists | API response and audit record |
| Create duplicate slug | Conflict response; no duplicate row | API response/database |
| Invalid slug or empty title | Validation error; no row created | API response |
| Update page metadata | Changes persisted; prior revision captured | Response and revision list |
| Edit page sections | Order/visibility/content persist; invalid payload rejected | API/browser |
| Preview draft | Draft visible only in authorized preview; public route does not leak draft | Browser + API |
| Publish | Authorized role publishes; revision and audit event captured | API/browser |
| Publish as editor | Forbidden | API response |
| Archive | Authorized role archives and public visibility is removed | API/browser |
| Restore revision | Correct snapshot restored; pre-restore snapshot captured | API/browser |
| Restore revision from another page | Not found/forbidden; no changes | API response |

## Editorial content workflow

- Create valid announcement/news draft; verify initial status and audit history.
- Confirm invalid content type and unsafe slug are rejected.
- Update title/summary/body; verify prior revision exists.
- Preview draft and verify public listing/detail excludes unpublished content.
- Publish as authorized admin; verify public listing/detail appears.
- Attempt publish as unauthorized role; verify forbidden and no state change.
- Archive/remove according to supported workflow; verify public content disappears.
- Exercise pagination, empty state, error state and malformed IDs.

## Roles and session controls

- Test each configured role against read, create, edit, publish, archive and restore permissions.
- Test inactive account, expired session, revoked session, invalid JWT and missing session ID.
- Test MFA enrollment, verification, recovery and reset procedure.
- Test cookie-authenticated mutation with missing, invalid and valid CSRF token.
- Test trusted origin, disallowed origin, missing Origin and API-token/browser differences.
- Ensure audit logs contain actor/action/resource but never access tokens, passwords, MFA seeds or sensitive request bodies.

## Responsive, accessibility and usability

- Test admin pages at 360px, 768px, 1024px and desktop widths.
- Keyboard-only navigation through menu, forms, tables, dialogs and action buttons.
- Verify visible focus, labels, error summaries and non-color status cues.
- Confirm reduced-motion settings and no essential content hidden by animation.
- Check long titles, empty lists, loading states and API failures.

## Release evidence

Record:

- Commit SHA and deployment environment
- Browser/device and viewport
- Test operator and date
- Passed/failed/not-run scenarios
- Bug links and severity
- Confirmation that backup restore drill and rollback plan were exercised

Do not mark any scenario passed based only on source-code inspection.