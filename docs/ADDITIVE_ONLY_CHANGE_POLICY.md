# R-Alpha additive-only change policy

This policy applies to every future change to the R-Alpha website.

## Non-negotiable rule

**New work must be additive by default.** Existing approved pages, sections, copy, cards, navigation, visual identity, responsive layouts, animations, interactions, settings, APIs, data and admin workflows must remain intact.

A feature request authorizes the requested addition only. It is not permission to redesign, replace, simplify, rename, remove, relocate, hide or rewrite unrelated existing work.

## Required implementation rules

1. Add new features as isolated components, sections, routes, modules, styles or API capabilities wherever practical.
2. Reuse existing design tokens and component contracts. Do not globally restyle existing elements to accommodate a new feature.
3. Scope new CSS to the new component or feature. Avoid broad selectors and global overrides.
4. Preserve existing desktop, tablet and mobile behavior. Add explicit responsive rules for new UI without changing approved breakpoints or layouts.
5. Preserve existing route paths, navigation destinations, content, card behavior, permissions, stored data and API response contracts. Extend contracts compatibly.
6. Do not delete or replace existing content or features. Do not change the order, wording or appearance of approved content unless the user explicitly asks.
7. Database changes must be additive and backward-compatible. Never drop, rename or destructively migrate existing tables, columns or records without explicit approval and a verified migration plan.
8. Keep feature flags or configuration defaults backward-compatible. A new feature must not silently change existing defaults.
9. If a requested feature cannot be added without modifying an existing component or contract, isolate the smallest necessary integration change, explain it in the PR, and request explicit approval before making a destructive or user-visible replacement.
10. Never claim a change is visually verified merely because it builds. Run desktop, tablet and mobile browser checks and inspect the affected pages.

## Required regression checks

Every PR must:
- Pass frontend typecheck, lint and production build.
- Pass backend tests and migration verification when backend/data is touched.
- Pass browser smoke and accessibility checks.
- Test the affected feature at desktop, tablet and mobile breakpoints.
- Check for horizontal overflow, broken links, console errors, and regressions in existing interactions.
- Include screenshots or preview links for meaningful visual changes.

## Pull request checklist

- [ ] This PR adds the requested capability without removing existing functionality.
- [ ] Existing approved content, routes, cards and interactions are preserved.
- [ ] CSS is scoped; no unrelated global redesign or override was introduced.
- [ ] Desktop, tablet and mobile behavior was checked.
- [ ] Existing API/data contracts remain backward-compatible.
- [ ] Any unavoidable modification to existing behavior is explicitly explained and approved.
- [ ] Automated regression checks pass.

## Change authority

Only an explicit user request can authorize removal, replacement, redesign, renaming or relocation of existing approved functionality. When uncertain, preserve the current behavior and add alongside it.
