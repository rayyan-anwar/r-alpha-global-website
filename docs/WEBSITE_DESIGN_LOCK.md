# R-Alpha website design and interaction lock

**Status:** Locked baseline, 19 December 2026  
**Applies to:** `main` and all future website changes.

This is a preservation contract for the approved website. It does not prevent additive improvements. It prevents silent redesign, relocation, removal or regression.

## Locked visual system

- The premium editorial layer is loaded from `src/app/premium-design.css` through `src/app/layout.tsx`.
- Keep the Obsidian/ink surfaces, titanium neutrals, electric-blue accent, editorial typography, deliberate whitespace, and destination-card hierarchy.
- Preserve the selected visitor theme, including readable light-theme card and menu contrast.
- Keep the CSS lightweight. Do not add a blocking intro, mandatory WebGL, or heavy always-on animation.

## Locked animation and universe behavior

- The homepage universe remains in its dedicated right-side hero visual area on desktop and tablet. It must not cover or sit behind the hero headline.
- The global Universe On/Off control is owned by the shared site layout. Do not reintroduce duplicate controls inside `ThreeDExperience`.
- The 3D scene must retain a usable non-WebGL/data-saving fallback. On touch-sized viewports, the canvas must not intercept ordinary page taps.
- R-Alpha Pulse keeps its orbital rings and infinity-core breathing/ripple motion, using the existing `pulse-orbit`, `pulse-orbit-core`, `pulse-infinity-breathe`, `pulse-infinity-ripple` and `pulse-orbit-drift` styles in `src/app/mobile-polish.css`.
- `prefers-reduced-motion: reduce` must disable the Pulse orbit/core/live-indicator motion without hiding the content or controls.
- Style editor controls remain styled by the existing `.theme-editor-panel` and `.theme-picker-panel` rules in `src/app/globals.css`. Keep the panel inside the viewport, scrollable and usable on touch screens.

## Locked motion gallery

- The Style panel exposes all 38 motion presets, including the seven cinematic reveal modes: logo cutout, letter grid, portfolio zoom, counter preloader, rapid image, curtain reveal and cinematic video.
- Each preset tile has its own CSS-only mini-scene, a distinct regression signature and an R-Alpha monogram mark. The larger preview stage follows the selected preset and carries a responsive-preview label.
- The count is derived from the actual preset array, not a hard-coded badge. Keep the count, preview tiles, CSS signatures and browser test in sync when a preset is added or removed.
- Mini-previews must remain inside the Style panel at 320px through desktop widths and stop animating when reduced motion is requested.

## Locked responsive contract

- Preserve the existing responsive rules in `src/app/mobile-polish.css` and `src/app/premium-design.css`.
- Existing layout breakpoints include 380px, 480px, 640px, 760px, 900px, 1050px, 1100px, 1200px and 1201px. Do not collapse these into one generic mobile breakpoint.
- Navigation must have explicit closed/open states. Closed destination menus must not leak links into document flow; open links must remain above the backdrop and keyboard/touch accessible.
- Preserve safe-area spacing for fixed controls and prevent horizontal overflow.
- Keep 44px touch targets for primary controls where the existing responsive rules establish them.

## Regression gates

The current browser suite in `tests/e2e/site-smoke.spec.ts` covers:
- homepage menu opening and navigation;
- responsive route and viewport overflow;
- homepage universe position, pointer behavior and fallback;
- global Universe toggle behavior;
- Pulse infinity animation, reduced-motion behavior, mood/category accessibility and feed sanitization.

Any change to a locked selector, keyframe, breakpoint, menu state or universe control must update or extend these tests in the same change. A build alone does not unlock or verify a visual change.

## CSS import order

Keep the current layout stylesheet order intentional:
1. `globals.css`
2. `mobile-polish.css`
3. `premium-design.css`

Do not reorder or remove these imports without checking the resulting cascade on homepage, inner pages, Style editor, Pulse and mobile navigation.

## Release rule

No blanket merge of stale branches. Rebase or selectively port changes onto current `main`, run the full relevant CI matrix, inspect the Vercel preview and preserve the approved baseline. This lock can be changed only by an explicit request to alter the named visual or interaction behavior.


## Premium Experience Studio

- The default dark identity is Obsidian Titanium: near-black surfaces, cool titanium text and restrained electric-blue accents. The previous brown/champagne accent is not the default brand treatment.
- Preserve visitor-selectable themes; the Obsidian Titanium palette is the default for new visitors and the Midnight theme identifier remains backward-compatible with existing saved preferences.
- The `/experience` route is the discovery hub for the eight ecosystem experiences. It links to existing live destinations and labels guided or in-development services accurately.
- Client accounts, private project rooms, file exchange and milestone tracking must remain labelled in development until authentication, storage, access controls and operational testing are complete.
- Keep the orbital Experience Studio motif CSS-only, responsive and disabled under reduced-motion preferences. Do not make WebGL mandatory.
- The Experience Studio route must remain in the sitemap, homepage destination list and global navigation. Its mobile layout is covered by the browser smoke suite.
