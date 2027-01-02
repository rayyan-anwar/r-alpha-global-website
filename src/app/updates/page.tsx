import Link from "next/link";
import { ArrowUpRight, Activity, CalendarDays, CheckCircle2, CircleDashed, Layers3, ShieldCheck, Smartphone } from "lucide-react";

const updates = [
  {
    date: "2 January 2027",
    dateTime: "2027-01-02",
    label: "Current-main CI, production deployment and operations check",
    title: "January 1 main-branch release is READY; scheduled database backup still fails",
    details: [
      "The inspected main branch is at commit 103d08cff7950b3da9330e85787080404b97c304. The repository's default branch is main, and the current production Vercel deployment dpl_XuktRZb9aZEKoJPT5rFT5nLWYkhb is READY for that exact commit.",
      "Website CI run #1401 completed successfully for commit 103d08cff7950b3da9330e85787080404b97c304. All six jobs passed: frontend typecheck and production build, backend tests and migration verification, and Chromium desktop, Chromium mobile, Firefox desktop and WebKit desktop browser checks. This is the CI result for the current main commit; it does not erase the earlier WebKit failure recorded for the preceding application commit.",
      "The hourly production health monitor run #53242032740 completed successfully on 2 January. Its website, API and database readiness check job passed. This is a successful scheduled health check, not a guarantee of continuous availability.",
      "Scheduled database backup run #53228530798 failed on 2 January in its dump, validation and PostgreSQL upload job. No successful backup is evidenced by this run. Backup configuration and a successful isolated restore drill remain required before database recovery can be treated as operational.",
      "The live /updates route returned HTTP 200 during this review. The current-main production deployment and CI were checked independently; the public journal update in this commit records only these observed results.",
      "Production CMS readiness remains unverified. Owner-controlled Super Admin and MFA activation, publishing-permission checks, genuine editorial records, approved venture destinations and persistent private media storage remain separate release gates."
    ],
  },

  {
    date: "1 January 2027",
    dateTime: "2027-01-01",
    label: "Production release verification and WebKit cursor regression",
    title: "31 December release is deployed; one WebKit hover check remains failing",
    details: [
      "The current main-branch documentation commit is a385b79cbb1307f950d6a3feeaa70f71c6ca7caa. The matching Vercel production deployment dpl_CNgNdkrn8DDFwyZV8UdzApBEUu9M reports READY and is associated with the main branch and this exact commit.",
      "GitHub Actions Website CI run #1414 completed with an overall failure. Five of six jobs passed: frontend dependency audit, lint, route and venture verification, TypeScript and production build; backend tests and migration verification; Chromium desktop; Chromium mobile; and Firefox desktop.",
      "The WebKit desktop job built the production site successfully and passed 48 tests, with two skipped, but one Cursor Studio regression failed. After hovering the 'Discover R-Alpha' link, the custom cursor's data-hovering attribute remained false instead of becoming true. This is an unresolved WebKit interaction/test failure; cross-browser CI is not fully green.",
      "No application behavior was changed in this review because the failure needs a targeted investigation before a safe fix can be justified. The production deployment remains READY, but deployment readiness does not override the failing WebKit check.",
      "The production CMS remains uninitialized: the README records zero administrator accounts, zero CMS pages and zero editorial entries. Database backup credentials, a verified backup and isolated restore drill, approved venture destination URLs, persistent private media storage, and owner-controlled Super Admin/MFA activation remain release gates."
    ],
  },

  {
    date: "31 December 2026",
    dateTime: "2026-12-31",
    label: "Style Studio interaction release and operational verification",
    title: "Origin-led theme transitions verified; backup configuration remains an open release blocker",
    details: [
      "The latest application change is main-branch commit 3826e6ec2c46936c5e4396518556ff3b6d45a866, merged on 30 December. It adds origin-led transitions from Style Studio controls, keeps controls interactive during the transition, avoids restarting an active transition while scrubbing, and synchronizes custom-cursor hover feedback. These changes refine existing behavior; they do not add new product capabilities.",
      "Website CI run #1413 completed successfully for commit 3826e6ec2c46936c5e4396518556ff3b6d45a866. All six jobs passed: frontend dependency audit, lint, route and venture verification, TypeScript and production build; backend tests and migration verification; and Chromium desktop, Chromium mobile, Firefox desktop and WebKit desktop browser and accessibility checks.",
      "The Vercel production deployment for the same commit reports READY. The deployment is dpl_2yTo15Heeh9DzuD3ZSnZH2Q1JauV.",
      "The hourly production health monitor run on 31 December completed successfully after its endpoint checks. This is the latest available health-monitor result, not a guarantee of continuous availability.",
      "Scheduled database backup run #49 failed at its backup-configuration check. The workflow reports that required repository Actions secrets are missing, so no database backup was created. The backup must not be considered operational until configuration is completed and a successful restore is verified.",
      "The public CMS still requires owner-controlled production administrator activation, MFA enrollment, publishing-permission verification and real editorial records. These are release gates, not capabilities inferred from the source code."
    ],
  },
  {
    date: "30 December 2026",
    dateTime: "2026-12-30",
    label: "Dependency maintenance and release verification",
    title: "Runtime, database-driver, migration, test and 3D dependencies updated",
    details: [
      "Main-branch dependency updates on 30 December raise FastAPI to the 0.168.5 minimum, psycopg to 3.3.11, pytest to 9.2.0, Alembic to 1.20.1, and Three.js plus its TypeScript definitions to 0.188.0. These are dependency maintenance changes; they do not represent new product capabilities.",
      "The latest inspected main-branch commit is f559d9e893a88a093c5a2b5741e60f3d2e2071f2. GitHub Actions Website CI run #1400 completed successfully for that commit.",
      "All six CI jobs passed: frontend dependency audit, lint, route and venture verification, TypeScript and production build; backend tests and migration verification; and Chromium desktop, Chromium mobile, Firefox desktop and WebKit desktop browser and accessibility checks.",
      "GitHub's Vercel status check for the same application commit reports success. This confirms the deployment status check for that commit; physical-device acceptance and owner-controlled CMS and production security setup remain separate release gates."
    ],
  },
  {
    date: "29 December 2026",
    dateTime: "2026-12-29",
    label: "Navigation simplification and Style Studio separation",
    title: "Style Studio section shortcuts removed from the three-bar site menus",
    details: [
      "Main-branch commit 043673095c7174849e73f767095b77af25f03d87 removes the nine Style Studio section shortcuts from both the homepage menu and shared site navigation. The controls remain inside the Style Studio panel; the change reduces the amount of content inside the site menus.",
      "The same commit updates the homepage and shared-navigation browser regression checks to assert that the shortcut groups are absent while retaining the existing public destination links, including the CACE venture route.",
      "Website CI run #1379 completed successfully. All six jobs passed: frontend dependency audit, lint, route and venture verification, TypeScript and production build; backend tests and migration verification; and Chromium desktop, Chromium mobile, Firefox desktop and WebKit desktop browser and accessibility checks.",
      "The matching Vercel production deployment for main commit 043673095c7174849e73f767095b77af25f03d87 reports READY. This confirms deployment status and automated CI for the application commit; physical-device acceptance and owner-controlled CMS and production security setup remain separate release gates."
    ],
  },
  {
    date: "28 December 2026",
    dateTime: "2026-12-28",
    label: "Light and Dark palettes and Style Studio menu access",
    title: "Explicit Light and Dark themes added; all nine Style Studio sections linked from the site menus",
    details: [
      "Main-branch commit 5962b5e9d75f5428ef2f52f97fd64be9e320b92a adds dedicated Light and Dark appearance palettes alongside the existing theme choices. The appearance selector now identifies 23 palettes.",
      "Both the homepage menu and shared site menu expose quick-access buttons for the nine existing Style Studio sections: Themes, Effects, Motion, Elements, Cursor, Accessibility, 3D Globe, Glass and Typography. The shortcuts dispatch the existing section-open event; they do not create a separate settings implementation.",
      "Removed the extra CACE destination from the homepage menu so that it is not duplicated. Existing venture routing remains available through the shared navigation and venture directory.",
      "Website CI run #1376 completed successfully. Its six jobs passed: frontend dependency audit, lint, route and venture verification, TypeScript and production build; backend tests and migration verification; and Chromium desktop, Chromium mobile, Firefox desktop and WebKit desktop browser and accessibility checks.",
      "GitHub's Vercel status check for this commit reports success. This is deployment status evidence; physical-device acceptance and owner-controlled CMS and production security setup remain separate release gates."
    ],
  },

  {
    date: "27 December 2026",
    dateTime: "2026-12-27",
    label: "Feedback dock placement and responsive utility spacing",
    title: "Feedback action is pinned to the viewport edge without covering desktop style controls",
    details: [
      "Main-branch commit 9d92b71f6743f3500c6e0280d41aeac493ea6971 moves the Feedback dock to a 12px bottom offset, respecting the device safe-area inset. This replaces the earlier elevated placement on both desktop and mobile.",
      "The same change raises the desktop Style utility stack to preserve separation from the bottom-pinned Feedback action. Existing Feedback destination and navigation behavior are retained.",
      "Website CI run #1327 completed successfully across all six jobs: frontend dependency audit, lint, route and venture verification, TypeScript check and production build; backend tests and migration verification; and Chromium desktop, Chromium mobile, Firefox desktop and WebKit desktop browser and accessibility checks.",
      "The matching Vercel production status check succeeded. The deployment record identifies commit 9d92b71f6743f3500c6e0280d41aeac493ea6971 on main and reports READY for the production environment.",
      "This automated verification does not replace physical-device acceptance or the remaining owner-controlled CMS and production security setup."
    ],
  },
  {
    date: "26 December 2026",
    dateTime: "2026-12-26",
    label: "Venture directory integration and production operations safeguards",
    title: "Public venture listings use managed records; feedback stays viewport-pinned",
    details: [
      "Main-branch commit 25fae1b998ad6a1b8aaeac0af230640e0e7eb53f connects the public Ventures directory, Ecosystem destination and Project Explorer to the shared admin-managed venture records. Conservative frontend fallback descriptions remain available if the public API cannot be reached.",
      "The same commit portals the Feedback control to document.body and pins its dock independently of transformed page sections and scroll containers. It adds a browser regression check for stable viewport position while scrolling, retaining separate desktop and mobile spacing.",
      "The production health monitor now allows a longer retry window for API readiness and liveness checks to accommodate transient cold starts. The scheduled database-backup workflow now fails visibly when required backup configuration is missing instead of reporting a green run after skipping the backup.",
      "Website CI run #1319 completed successfully for this commit. The frontend dependency audit, lint, route and venture verification, TypeScript check, production build, backend tests and migration verification, Chromium desktop, Chromium mobile, Firefox desktop and WebKit desktop browser checks all passed.",
      "The Vercel status check for this commit reports failure with a build-rate-limit upgrade link. The latest READY production deployment currently available in the deployment history is still for commit 0fbbe3fd993bd107ea55acb93730c4ef9faaffa4, not this commit.",
      "The scheduled database-backup run #43 failed because required backup secrets are not configured; no successful backup is evidenced. The latest documented API health-monitor run #51 returned HTTP 502 for /ready and /health after retries. These remain production operations blockers."
    ],
  },
  {
    date: "24 December 2026",
    dateTime: "2026-12-24",
    label: "Venture directory and brand identity journal update",
    title: "CampusPulse and R-Alpha Education profiles documented; infinity signature refined",
    details: [
      "The 21 December main-branch change adds dedicated CampusPulse and R-Alpha Education venture profiles. Both are explicitly labelled In Development. Their descriptions distinguish intended workflows from features that still require provider configuration, security review or end-to-end verification.",
      "CampusPulse content describes its planned college attendance and academic-administration direction, including role-specific workflows, student and teacher records, timetables and reporting. It does not present fingerprint sign-in or messaging integrations as available.",
      "R-Alpha Education content describes its learning and exam-preparation direction, including educator-led learning, practice, exam information and opportunities. Course availability, external content and question-bank partnerships remain conditional on verified sources and permissions.",
      "The 22 December main-branch commits refine the R-Alpha infinity brand mark and add a restrained breathing, orbital and ripple treatment. The CSS includes a prefers-reduced-motion fallback.",
      "The latest main-branch commit 9a82124ed3ab7bfdc1aeacccdcb73141606ac9cc has Website CI run #1247 completed successfully. All six jobs passed, including frontend audit, lint, route and venture verification, type checking, production build, backend tests and migration verification, plus Chromium desktop, Chromium mobile, Firefox desktop and WebKit desktop browser checks.",
      "GitHub reports a successful Vercel status check for the same commit. This is deployment status evidence; it does not replace physical-device acceptance or owner-controlled CMS activation."
    ],
  },

  {
    date: "22 December 2026",
    dateTime: "2026-12-22",
    label: "Responsive Style Studio regression coverage",
    title: "Scroll-to-reveal behavior added to the mobile Style Studio browser check",
    details: [
      "Main-branch commit d3d28c46196a01b70e89c11989369287b0f2b4c6 adds a mobile viewport scroll gesture and a visibility assertion before the Style Studio control is activated. This strengthens coverage for the deliberate reveal interaction without changing the public interface.",
      "Website CI run #1219 completed the frontend dependency audit, lint, route and venture verification, TypeScript check, production build, backend tests and migration verification successfully. The WebKit desktop browser job also passed.",
      "The Chromium desktop, Chromium mobile and Firefox desktop browser jobs failed. The Chromium desktop logs show two Style Studio/appearance-control tests timing out while trying to click the Choose website style button because it was not visible at click time. This is an unresolved responsive interaction or test-timing issue; the cross-browser matrix is not green.",
      "Vercel reports a successful production status and a READY deployment for main commit d3d28c46196a01b70e89c11989369287b0f2b4c6. This confirms deployment readiness, not complete browser acceptance."
    ],
  },
  {
    date: "20 December 2026",
    dateTime: "2026-12-20",
    label: "Obsidian Titanium identity and Experience Studio release",
    title: "Premium Obsidian redesign and Experience Studio reach production",
    details: [
      "Merged PR #88 sets Obsidian Titanium as the default appearance palette and applies the titanium accent consistently across the existing site components.",
      "The new Experience Studio is available at /experience and is linked from the main navigation and homepage. Its responsive page and feature states are covered by the release browser checks.",
      "The Experience Studio route was added to the sitemap. The change also removes an unused icon, clarifies personalization controls and keeps homepage destination indices unique.",
      "Main-branch Website CI run #1183 completed successfully across all six jobs: frontend dependency audit, lint, route and venture verification, TypeScript and production build; backend tests and migration verification; and Chromium desktop, Chromium mobile, Firefox desktop and WebKit desktop browser and accessibility checks.",
      "The matching Vercel production status is successful, and the release tracker records the deployment READY for commit 6c380869fc06ad040a09b4377ec4f047545f646d. This does not replace physical-device acceptance or owner-controlled CMS setup."
    ],
  },
  {
    date: "20 December 2026",
    dateTime: "2026-12-20",
    label: "Motion Lab, premium typography and responsive verification",
    title: "Thirty-seven motion studies and a refined typography system reach production",
    details: [
      "Merged PR #80 adds the dedicated Motion Lab with 37 original responsive CSS previews, category filters, per-preview pause/play controls and Apply in Style actions.",
      "The appearance system now includes a premium editorial typography layer and 32 mapped font choices across the existing 21 themes. The Style editor retains its 38 motion presets and seven cinematic reveal modes.",
      "The same release corrects WebKit fallback sizing for the universe scene when WebGL is unavailable and stabilizes the mobile compact-navigation browser check.",
      "Main-branch Website CI run 50590484595 passed all six jobs: frontend audit, lint, route verification, typecheck, production build, backend tests and migration verification, plus Chromium desktop/mobile, Firefox desktop and WebKit desktop browser and accessibility checks.",
      "Vercel production deployment dpl_CxYfkkDQN2dAqzUiR8Yg64idi8Fr reached READY for main commit 1c9e0aeae848f198d10dbe08cf73210c4884e136. Production route checks returned HTTP 200 for the homepage, Pulse, Projects, Technology Radar, Motion Lab, Updates, Contact and Admin entry. Physical-device acceptance and owner-controlled CMS setup remain separate release gates."
    ],
  },
  {
    date: "20 December 2026",
    dateTime: "2026-12-20",
    label: "Typography controls, newsroom thumbnails and Pulse reliability",
    title: "Typography selector expanded and RSS thumbnail parsing corrected",
    details: [
      "Main-branch commits 4b2d5623 and 91ce4c54 expand the appearance selector to 32 font choices and load the curated web-font families used by those choices. The font families are requested from Google Fonts; no paid font service or new package dependency was added.",
      "Commit daf1f607 changes the RSS image extraction call to inspect the complete feed item markup, allowing the existing thumbnail parser to see image elements outside the summary field.",
      "Commits 2a6f32d7 and 6bea9471 correct the Pulse page carousel ref declaration. The final commit is 6bea9471b24ee168c8e80f5c4934ff20be09220f.",
      "Website CI run 50514689349 completed successfully for the final main-branch commit. The dependency audit, lint, route and venture verification, TypeScript check, production build, backend tests, migration verification, Chromium desktop/mobile, Firefox desktop and WebKit desktop browser and accessibility jobs all passed.",
      "GitHub reports the matching Vercel production status as successful, and the Vercel deployment record reports READY for commit 6bea9471. This automated verification does not replace physical-device acceptance. Production CMS activation and owner-controlled setup remain separate release gates."
    ],
  },
  {
    date: "19 December 2026",
    dateTime: "2026-12-19",
    label: "Pulse, navigation, cinematic motion and mobile rendering",
    title: "Homepage menu and Pulse motion restored; seven reveal presets added",
    details: [
      "Main-branch commit 4320b59f restores the homepage three-bar menu visibility, adds visible orbital styling to the R-Alpha Pulse illustration, and adds seven selectable Style motion presets: logo cutout, letter grid, portfolio zoom, counter preloader, rapid image, curtain reveal and cinematic video reveal.",
      "The same change reduces the Three.js scene workload on compact viewports, including fewer star, galaxy and asteroid particles, a lower renderer pixel-ratio cap, and a 30-fps render cap. This is an implementation-level workload reduction; no device benchmark result is claimed.",
      "Reduced-motion CSS fallbacks are included for the new reveal effects and Pulse orbital animation. Website CI run 50352260622 completed successfully: frontend dependency audit, lint, route and venture verification, type checking, production build, backend tests and migration verification, plus Chromium desktop/mobile, Firefox desktop and WebKit desktop browser and accessibility jobs all passed.",
      "Vercel reported the matching main-branch production deployment READY for commit 4320b59ffa5ffbfed70ef918be39460b89830714. Physical-device acceptance and production CMS activation remain separate release gates."
    ],
  },

  {
    date: "17 December 2026",
    dateTime: "2026-12-17",
    label: "Responsive homepage layout and release verification",
    title: "Homepage navigation layout rules separated by desktop, tablet and mobile breakpoints",
    details: [
      "The main-branch change in commit 445c178e adds explicit homepage header layout rules for wide desktop, tablet, mobile and narrow-phone widths. The existing navigation destinations and routes are retained; the responsive rules adjust layout, menu width and tap-target sizing.",
      "Website CI run 49977906684 completed successfully for this commit. Frontend dependency audit, lint, route and venture-profile verification, TypeScript checking and production build passed. Backend migration verification and backend tests passed. Chromium desktop, Chromium mobile, Firefox desktop and WebKit desktop browser and accessibility test jobs also passed.",
      "Vercel reported the matching main-branch production deployment READY for commit 445c178e. Physical-device acceptance remains separate from automated browser coverage."
    ],
  },

  {
    date: "16 December 2026",
    dateTime: "2026-12-16",
    label: "Homepage navigation cleanup and regression review",
    title: "Homepage destination cards restored and duplicate navigation removed",
    details: [
      "Main-branch commits restored the premium homepage destination-card treatment, corrected duplicate destination numbering, removed a duplicate Pulse navigation item and removed an unused icon import. The latest cleanup also uses a supported flex alignment value.",
      "For commit 0610b672, the Website CI frontend lint, route verification, TypeScript check and production build completed successfully. Backend migration verification and backend tests also completed successfully.",
      "The Chromium desktop, Chromium mobile, Firefox desktop and WebKit desktop browser-test jobs all failed at the browser and accessibility test step. Their detailed failure output was not available in this review, so cross-browser acceptance is not claimed.",
      "No new production deployment status was independently verified in this review. The production CMS launch gates documented below remain open."
    ],
  },
  {
    date: "14 December 2026",
    dateTime: "2026-12-14",
    label: "Navigation test reliability and CMS release baseline",
    title: "Responsive menu regression checks stabilized; production database and API deployment verified",
    details: [
      "Updated the homepage and inner-page navigation tests to use stable button selectors instead of accessible names that intentionally change from Open to Close when a menu expands. Production navigation behavior was not changed.",
      "Frontend lint, route verification, type checking and production build passed; backend tests and migration verification, Chromium desktop/mobile and Firefox desktop browser checks also passed. The WebKit desktop job was still installing its browser when this entry was recorded, so the full CI matrix is not marked green.",
      "Manually deployed the Render API from main. Render reported the deployment LIVE; application logs confirmed startup and successful HTTP 200 responses for the published-content API requests.",
      "A read-only production database check confirmed migration head 0012_seed_cace_venture, nine venture rows including CACE, and the editorial source_url column. The database still has zero administrator accounts, zero CMS pages and zero editorial entries.",
      "The matching Vercel production deployment reached READY. Production CMS activation, persistent media storage and the remaining owner-controlled release gates are still pending."
    ],
  },
  {
    date: "13 December 2026",
    dateTime: "2026-12-13",
    label: "Appearance and accessibility",
    title: "Appearance editor expands to 21 themes",
    details: [
      "Added the premium Nebula palette, taking the appearance editor beyond the requested 20-theme threshold.",
      "Kept the existing custom RGB and gradient controls, font choices, glass treatments, high-contrast default and optional motion/effects.",
      "Added Escape-key dismissal for the venture detail panel to improve keyboard accessibility.",
      "The frontend build, backend checks and desktop/mobile browser matrix passed; the production Vercel deployment reached READY."
    ],
  },
  {
    date: "13 December 2026",
    dateTime: "2026-12-13",
    label: "Immersive venture ecosystem",
    title: "Nine R-Alpha ventures now orbit the central 3D globe",
    details: [
      "Aligned the orbital scene with the nine public venture profiles: AIVora, FORTIS, CACE, BotForge, Fortisni, COOKSY, VAYRO, R-Trade and R-Alpha Ayurveda.",
      "Added separate tilted orbits, drag-to-rotate, wheel zoom, hover labels and a click-to-open venture detail panel with a direct profile link.",
      "Added a keyboard-accessible venture directory so the WebGL scene is not the only way to explore the ecosystem.",
      "The PR passed frontend, backend, desktop, mobile and cross-browser CI checks; the matching Vercel production deployment reached READY.",
      "Physical-device visual QA remains a separate release gate."
    ],
  },
  {
    date: "13 December 2026",    dateTime: "2026-12-13",
    label: "Navigation, cursor and newsroom reliability",
    title: "Cursor, scrolling and server-rendered editorial connections corrected",
    details: [
      "Kept the native pointer visible until the custom cursor has initialized, and made natural document scrolling the default.",
      "Connected News, Technology News, Intelligence Hub and sitemap server-side requests to the configured server-only API target.",
      "Corrected the homepage destination numbering and added browser regression checks for the orbital venture directory.",
      "The production deployment is READY. The newsroom integration is connected, but the production database still has zero published editorial entries."
    ],
  },
  {
    date: "11 December 2026",
    dateTime: "2026-12-11",
    label: "Brand consistency and navigation",
    title: "A dedicated infinity mark now identifies the global navigation and footer",
    details: [
      "Replaced the platform-dependent infinity emoji in the shared navigation and footer with the reusable InfinityMark component.",
      "Kept the existing brand text, navigation destinations, footer links and responsive menu behaviour unchanged.",
      "The main-branch commit passed frontend lint, route verification, type checking and production build, backend tests and migration verification, plus Chromium desktop/mobile, Firefox desktop and WebKit desktop browser and accessibility checks.",
      "The matching Vercel production deployment reached READY."
    ],
  },
  {
    date: "10 December 2026",
    dateTime: "2026-12-10",
    label: "Admin media safety and release verification",
    title: "Production media uploads now fail closed until durable storage is configured",
    details: [
      "Disabled admin media uploads in production while private persistent object storage and malware scanning remain unconfigured; the endpoint returns HTTP 503 rather than writing uploads to ephemeral application storage.",
      "Kept the development upload path available and added backend tests for both production fail-closed behaviour and development availability.",
      "Added coverage for the root API liveness endpoint and verified the media-upload guard with the backend test and migration suite.",
      "The current main-branch commit passed frontend lint, route verification, type checking and production build, backend tests and migration verification, plus Chromium desktop/mobile, Firefox desktop and WebKit desktop browser and accessibility checks.",
      "The matching Vercel production deployment reached READY."
    ],
  },
  {
    date: "09 December 2026",
    dateTime: "2026-12-09",
    label: "CACE public early release",
    title: "CACE browser access and local dashboard package added to the venture profile",
    details: [
      "Published direct links to the CACE browser experience, source ZIP and GitHub repository from the public venture profile.",
      "Documented the browser-visible analysis and CPU/WebGPU benchmark scope separately from the optional local Python dashboard, including CPU-first operation and CUDA limitations.",
      "Added explicit notes about unsigned Windows packaging, local report handling and the remaining need for physical-device validation.",
      "The main-branch commit passed frontend lint, route verification, type checking and production build, backend tests and migration verification, and Chromium desktop/mobile, Firefox desktop and WebKit desktop browser and accessibility checks.",
      "The matching Vercel production deployment reached READY."
    ],
  },
  {
    date: "08 December 2026",
    dateTime: "2026-12-08",
    label: "Venture profiles and interaction quality",
    title: "COOKSY and CACE profiles expanded; interface and browser checks stabilized",
    details: [
      "Expanded the public COOKSY and CACE venture descriptions across the homepage, ecosystem directory and Software Hub, while keeping development status and capability boundaries explicit.",
      "Improved the Style editor interaction, simplified effect controls, and retained gradient colour support for interaction effects.",
      "Added scoped icon-to-alpha hover and touch animation, refined Device Health placement and its free-premium positioning, and corrected a device-health CSS compatibility warning.",
      "The merged main-branch commit passed frontend lint, route verification, type checking, production build, backend tests and migration verification, plus Chromium desktop/mobile, Firefox desktop and WebKit desktop browser smoke and accessibility checks.",
      "The matching Vercel production deployment reached READY."
    ],
  },
  {
    date: "07 December 2026",
    dateTime: "2026-12-07",
    label: "Journal semantics and accessibility",
    title: "Development entries now expose machine-readable dates",
    details: [
      "Added valid ISO calendar dates to each journal entry and exposed them through the semantic time element.",
      "Kept the visible date format unchanged while making publication dates easier for browsers, assistive technology and indexing systems to interpret."
    ],
  },
  {
    date: "06 December 2026",
    dateTime: "2026-12-06",
    label: "Appearance editor accessibility",
    title: "Style editor now layers above the full page",
    details: [
      "Rendered the appearance dialog through a document-level portal so it is not clipped or trapped by page stacking contexts.",
      "Locked background scrolling while the dialog is open and retained Escape-key dismissal.",
      "Verified the associated main-branch commit with successful frontend lint, route verification, typecheck, production build, backend migration and test checks, plus desktop, mobile and accessibility browser checks.",
      "Confirmed the associated Vercel production deployment reached READY."
    ],
  },
  {
    date: "05 December 2026",
    dateTime: "2026-12-05",
    label: "Themes and visual experience",
    title: "Twelve themes, glass surfaces and deeper 3D styling",
    details: [
      "Added twelve selectable colour palettes with a saved user preference shared across the website.",
      "Applied Apple-inspired glassmorphism, translucent panels, backdrop blur and layered depth styling.",
      "Retained the existing Three.js visual scenes and responsive motion behaviour, including reduced-motion accessibility support.",
      "Verified frontend, backend, cross-browser, mobile and accessibility checks; the production deployment for this change is READY."
    ],
  },
  {
    date: "05 December 2026",
    dateTime: "2026-12-05",
    label: "Venture directory",
    title: "CACE added to the R-Alpha technology ecosystem",
    details: [
      "Added a dedicated CACE profile describing its local-first CPU/GPU computing direction and current browser-based device analysis scope.",
      "Connected CACE to the homepage, Software Hub, venture directory and Technology page.",
      "Clearly separated implemented browser analysis from future native hardware, CUDA and local AI execution work."
    ],
  },
  {
    date: "05 December 2026",
    dateTime: "2026-12-05",
    label: "Website experience",
    title: "FORTIS becomes part of the public ecosystem story",
    details: [
      "Added a dedicated FORTIS programming-language profile and connected it to the homepage, Technology page, Ecosystem and Software Hub.",
      "Expanded the homepage with a clearer founder section, software discovery cards and a more detailed venture overview.",
      "Kept development status explicit so concepts are not presented as launched products."
    ],
  },
  {
    date: "04 December 2026",
    dateTime: "2026-12-04",
    label: "Experience and quality",
    title: "Responsive and motion refinements",
    details: [
      "Continued responsive layout refinements for narrow phones, tablets and desktop screens.",
      "Improved motion handling and respect for reduced-motion accessibility preferences.",
      "Continued keyboard focus and contrast improvements."
    ],
  },
  {
    date: "03 December 2026",
    dateTime: "2026-12-03",
    label: "Platform foundations",
    title: "Operational foundations and publishing readiness",
    details: [
      "Continued the deployment runbook and environment configuration checklist.",
      "Kept backend-dependent features clearly separated until production API, database and storage are configured.",
      "Maintained the free-hosting approach while the project is being prepared."
    ],
  },
];

const roadmap = [
  { title: "Public website and venture profiles", status: "Live", detail: "Corporate pages, nine venture profiles, responsive navigation and orbital discovery.", icon: Layers3 },
  { title: "Daily development journal", status: "Started", detail: "A public record of dated changes, decisions and verified progress.", icon: CalendarDays },
  { title: "Quality and accessibility", status: "In progress", detail: "Build checks, route checks, keyboard navigation, contrast and responsive browser testing.", icon: Smartphone },
  { title: "Admin CMS and publishing", status: "Built; setup pending", detail: "Admin modules are in source; first production administrator and real content records remain release gates.", icon: ShieldCheck },
  { title: "Technical Newsroom", status: "Connected; content pending", detail: "The server-side API connection is live, but the production editorial database still has no published entries.", icon: Activity },
];

export const metadata = {
  title: "Daily Updates & Roadmap",
  description: "Dated development updates, product changes and the public roadmap for R-Alpha Global.",
};

export default function UpdatesPage() {
  return (
    <main className="profile-shell updates-page">
      <Link href="/" className="profile-back">← Back to R-Alpha</Link>
      <div className="profile-kicker">R-ALPHA · DEVELOPMENT JOURNAL</div>
      <h1>Progress, made<br/>visible.</h1>
      <p className="profile-intro">A dated record of website improvements, venture milestones and engineering work. Entries describe changes that have been made or work that is explicitly in progress. Planned items are labelled separately.</p>

      <section className="updates-status" aria-label="Update policy">
        <div><Activity size={18}/><span><strong>Daily change log</strong><small>Latest entry: 1 January 2027</small></span></div>
        <p>We will add an entry when a meaningful change is completed. This page is a public journal, not a live system monitor; deployment and test status are only marked complete after verification.</p>
      </section>

      <section className="updates-feed" aria-labelledby="updates-heading">
        <div className="updates-section-heading"><span className="section-tag">01 — CHANGE HISTORY</span><h2 id="updates-heading">Latest changes</h2></div>
        {updates.map((item) => (
          <article className="update-entry" key={item.title}>
            <div className="update-date"><CalendarDays size={15}/><time dateTime={item.dateTime}>{item.date}</time></div>
            <div className="update-content"><span className="update-label">{item.label}</span><h3>{item.title}</h3><ul>{item.details.map((detail) => <li key={detail}>{detail}</li>)}</ul></div>
          </article>
        ))}
      </section>

      <section className="updates-roadmap" aria-labelledby="roadmap-heading">
        <div className="updates-section-heading"><span className="section-tag">02 — WHAT&apos;S NEXT</span><h2 id="roadmap-heading">Development roadmap</h2></div>
        <div className="updates-roadmap-grid">
          {roadmap.map((item) => { const Icon = item.icon; return <article key={item.title}><div className="roadmap-card-top"><Icon size={19}/><span>{item.status === "Live" ? <CheckCircle2 size={14}/> : <CircleDashed size={14}/>} {item.status}</span></div><h3>{item.title}</h3><p>{item.detail}</p></article>; })}
        </div>
      </section>

      <div className="profile-note">Accuracy note: this journal does not imply that every venture is launched, that backend services are connected, or that pending automated tests have passed. Product availability and verified deployment status will be stated separately.</div>
      <Link href="/ecosystem" className="profile-cta">Explore the ecosystem <ArrowUpRight size={16}/></Link>
    </main>
  );
}