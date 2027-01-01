import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("homepage links to its dedicated section pages", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
  for (const path of ["/technology", "/innovation-labs", "/research", "/business", "/ventures", "/software", "/careers", "/contact", "/about", "/intelligence", "/technology-radar", "/projects", "/opportunities", "/ventures/cace"]) {
    await expect(page.locator(`a[href="${path}"]`).first()).toBeAttached();
  }
});

test("all homepage destination logos animate and respect reduced motion", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const marks = page.locator(".home-destination-mark");
  await expect(marks).toHaveCount(14);
  await expect(page.locator(".home-page .infinity-brand-glyph")).toBeVisible();
  const motion = await marks.first().evaluate((element) => ({
    wrapper: getComputedStyle(element).animationName,
    orbit: getComputedStyle(element, "::before").animationName,
    stroke: getComputedStyle(element.querySelector("svg path, svg circle, svg line, svg polyline")!).animationName,
  }));
  expect(motion.wrapper).toContain("home-mark-float");
  expect(motion.orbit).toContain("home-mark-orbit");
  expect(motion.stroke).toContain("home-mark-draw");
  const everyMarkAnimates = await marks.evaluateAll((elements) => elements.every((element) =>
    getComputedStyle(element).animationName.includes("home-mark-float") &&
    getComputedStyle(element, "::before").animationName.includes("home-mark-orbit")
  ));
  expect(everyMarkAnimates).toBeTruthy();

  const firstCard = page.locator(".home-destination").first();
  const firstMark = firstCard.locator(".home-destination-mark");
  if (testInfo.project.name === "chromium-mobile") {
    await firstCard.evaluate((element) => (element as HTMLAnchorElement).focus());
  } else {
    await firstCard.hover();
  }
  await expect.poll(() => firstMark.evaluate((element) => getComputedStyle(element, "::after").opacity)).toBe("1");
  await expect.poll(() => firstMark.evaluate((element) => getComputedStyle(element, "::after").content)).toBe('"∞"');
  await expect.poll(() => firstMark.locator("svg").evaluate((element) => getComputedStyle(element).opacity)).toBe("0");
  await expect.poll(() => firstCard.evaluate((element) => getComputedStyle(element).borderTopColor)).toContain("215, 182, 111");
  await firstCard.evaluate((element) => (element as HTMLElement).blur());
  await page.keyboard.press("Tab");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => marks.first().evaluate((element) => getComputedStyle(element).animationName)).toBe("none");
  await expect.poll(() => page.locator(".home-page .infinity-brand-glyph").evaluate((element) => getComputedStyle(element).animationName)).toBe("none");
});


test("homepage displays a daily notification and links CACE from its destination tiles", async ({ page }) => {
  await page.goto("/");
  const notification = page.getByRole("complementary", { name: "Daily R-Alpha notification" });
  await expect(notification).toBeVisible();
  await expect(notification.getByText(/R-ALPHA DAILY|R-ALPHA PULSE|R-ALPHA ANNOUNCEMENT/)).toBeVisible();
  await expect(page.locator('.home-destination[href="/ventures/cace"]')).toBeVisible();
  await expect(notification.getByRole("link", { name: /Read update/ })).toBeVisible();
});

test("mobile homepage hamburger stays on the right of the brand", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const brandLocator = page.locator(".home-page > .nav > .brand");
  const menuLocator = page.locator(".home-page > .nav > .nav-actions > .home-menu-button");
  const navLocator = page.locator(".home-page > .nav");
  await expect(brandLocator).toBeVisible();
  await expect(menuLocator).toBeVisible();
  const brand = await brandLocator.boundingBox();
  const menu = await menuLocator.boundingBox();
  const nav = await navLocator.boundingBox();
  expect(brand).not.toBeNull();
  expect(menu).not.toBeNull();
  expect(nav).not.toBeNull();
  expect(menu!.x).toBeGreaterThan(brand!.x + brand!.width);
  expect(nav!.x + nav!.width - (menu!.x + menu!.width)).toBeLessThanOrEqual(18);
});

test("website feedback action is permanently placed inside the site footer", async ({ page }, testInfo) => {
  await page.setViewportSize(testInfo.project.name === "chromium-mobile" ? { width: 390, height: 844 } : { width: 1440, height: 900 });
  await page.goto("/");
  const footer = page.locator(".global-footer");
  const feedback = footer.getByRole("link", { name: "Share website feedback" });
  await expect(footer).toBeAttached();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(feedback).toBeVisible();
  await expect(feedback).toHaveAttribute("href", "/contact?topic=Website%20feedback");
  const placement = await feedback.evaluate((element) => ({
    insideFooter: Boolean(element.closest(".global-footer")),
    position: getComputedStyle(element).position,
    parentTag: element.parentElement?.tagName ?? "",
  }));
  expect(placement.insideFooter).toBeTruthy();
  expect(placement.parentTag).toBe("FOOTER");
  expect(placement.position).not.toBe("fixed");
  expect(placement.position).not.toBe("sticky");
});

test("homepage universe stays in a dedicated right-side visual column without floating controls", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "chromium-mobile", "The mobile suite separately verifies the compact universe fallback and tap-safe behavior.");
  test.setTimeout(90_000);
  await page.goto("/");
  for (const width of [1280, 1440, 1600]) {
    await page.setViewportSize({ width, height: 900 });
    const hero = page.locator(".home-page > .home-hero");
    const scene = hero.locator(":scope > .hero-3d-scene");
    const copy = hero.locator(":scope > .hero-copy");
    await expect(scene).toBeVisible({ timeout: 20_000 });
    await expect(scene).toHaveAttribute("data-webgl", /^(active|lightweight|unavailable)$/, { timeout: 20_000 });
    await expect(copy).toBeVisible();
    await expect(scene.locator(".orbital-universe-ui")).toHaveCount(0);
    await expect(scene.getByRole("button", { name: /Universe:|Explore ventures/ })).toHaveCount(0);
    const layout = await page.evaluate(() => {
      const hero = document.querySelector(".home-page > .home-hero")!;
      const scene = hero.querySelector(":scope > .hero-3d-scene")!;
      const copy = hero.querySelector(":scope > .hero-copy")!;
      const heroRect = hero.getBoundingClientRect();
      const sceneRect = scene.getBoundingClientRect();
      const copyRect = copy.getBoundingClientRect();
      return { heroLeft: heroRect.left, heroWidth: heroRect.width, sceneLeft: sceneRect.left, sceneRight: sceneRect.right, copyRight: copyRect.right };
    });
    expect(layout.sceneLeft).toBeGreaterThan(layout.heroLeft + layout.heroWidth * .42);
    expect(layout.sceneRight).toBeLessThanOrEqual(width + 1);
    expect(layout.copyRight).toBeLessThanOrEqual(layout.sceneLeft + 1);
  }
});

test("all nine venture directory links resolve to real profiles", async ({ page }) => {
  for (const slug of ["aivora", "fortis", "cace", "botforge", "fortisni", "cooksy", "vayro", "r-trade", "r-alpha-ayurveda"]) {
    await page.goto("/ventures/" + slug);
    await expect(page.locator("h1").first(), slug + " profile heading").toBeVisible();
    await expect(page.locator("main.profile-shell").last()).not.toContainText("Profile not found.");
  }
});


test("site search filters the public destination directory", async ({ page }) => {
  await page.goto("/search");
  const search = page.getByRole("searchbox", { name: "Search website pages" });
  await expect(search).toBeVisible();
  await search.fill("research");
  await expect(page.getByRole("link", { name: /Research.*Explore|Research.*Open page/i }).first()).toBeVisible();
  await search.fill("no-such-destination");
  await expect(page.locator(".search-results .home-destination")).toHaveCount(0);
  await expect(page.locator(".search-results + .ra-empty-state")).toContainText("No matching destinations");
  await search.clear();
  await expect(page.locator(".search-results .home-destination").first()).toBeVisible();
});

test("the animated Unicode infinity mark is part of the brand without an intro overlay", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".infinity-entry")).toHaveCount(0);
  const homeMark = page.locator(".home-page .infinity-brand-glyph");
  await expect(homeMark).toBeVisible();
  await expect(homeMark).toHaveText("♾️");
  await expect(homeMark).toHaveCount(1);

  await page.goto("/technology");
  await expect(page.locator(".infinity-entry")).toHaveCount(0);
  const sectionMark = page.locator(".global-nav .infinity-brand-glyph");
  await expect(sectionMark).toBeVisible();
  await expect(sectionMark).toHaveText("♾️");
  await expect(sectionMark).toHaveCount(1);
  await expect(page.locator(".global-footer .infinity-brand-glyph")).toHaveText("♾️");
});

test("mobile layout has no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
});

test("primary pages pass automated accessibility scan", async ({ page }) => {
  // WebKit is slower when Axe audits five fully rendered routes in one test.
  test.setTimeout(90_000);
  // Audit the fully rendered reduced-motion state; off-screen reveal elements otherwise remain translucent.
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/", "/ventures", "/about", "/contact", "/accessibility"]) {
    await page.goto(path);
    // Wait for visible scroll-reveal transitions on every route; not all pages use #main-content.
    await page.waitForFunction(() =>
      [...document.querySelectorAll(".motion-reveal.motion-visible")].every(
        (element) => Number(getComputedStyle(element).opacity) >= 0.99
      )
    );
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(results.violations, path + " accessibility violations").toEqual([]);
  }
});

test("keyboard focus is visible on the first interactive element", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus-visible")).toBeVisible();
});


test("public pages render on narrow mobile viewports without horizontal overflow", async ({ page }) => {
  for (const width of [320, 360, 375, 390]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/", "/ventures", "/about", "/contact", "/technology", "/ventures/aivora"]) {
      await page.goto(path);
      await expect(page.locator("body")).toBeVisible();
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(dimensions.content, path + " overflows at " + width + "px").toBeLessThanOrEqual(dimensions.viewport + 1);
    }
  }
});

test("admin entry routes render and expose the login route", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/admin");
  await expect(page.getByRole("link", { name: /administrator sign in/i })).toHaveAttribute("href", "/admin/login");
  await page.goto("/admin/login");
  await expect(page.getByRole("heading", { name: /administrator sign in/i })).toBeVisible();
});


test("the three-bar home menu opens and navigates on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const trigger = page.locator(".home-menu-button");
  await expect(trigger).toBeVisible();
  await expect(trigger).toHaveAttribute("data-hydrated", "true");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  const menu = page.locator("#home-site-menu");
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "Technical Newsroom" }).click();
  await expect(page).toHaveURL(/\/technology-news$/);
});

test("homepage uses the same single hamburger menu on desktop and mobile", async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.locator(".home-main-nav")).toHaveCount(0);
    await expect(page.locator(".home-page .nav-cta")).toHaveCount(0);
    const trigger = page.getByRole("button", { name: "Site menu" });
    await expect(trigger).toBeVisible();
    await trigger.click();
    const menu = page.locator("#home-site-menu");
    await expect(menu).toBeVisible();
    await expect(menu.locator(".home-style-shortcuts")).toHaveCount(0);
    await expect(menu.getByRole("link", { name: "CACE · Compute Analysis" })).toHaveCount(1);
    for (const [label, href] of [["CACE · Compute Analysis", "/ventures/cace"], ["Device Health", "/device-health"], ["Help & Support", "/support"], ["Privacy", "/privacy"], ["Technical Newsroom", "/technology-news"]]) {
      await expect(menu.getByRole("link", { name: label }).first()).toHaveAttribute("href", href);
    }
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
  }
});

test("homepage hamburger menu dismisses on outside tap and Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Site menu" });
  const menu = page.locator("#home-site-menu");
  await trigger.click();
  await expect(menu).toBeVisible();
  const newsroomLink = menu.getByRole("link", { name: "Technical Newsroom" });
  await expect(newsroomLink).toBeVisible();
  await expect(newsroomLink).toHaveCSS("pointer-events", "auto");
  await page.getByRole("button", { name: "Close navigation menu" }).click({ position: { x: 4, y: 4 } });
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Site menu" }).click();
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Site menu" }).click();
  await menu.getByRole("link", { name: "Technical Newsroom" }).click();
  await expect(page).toHaveURL(/\/technology-news$/);
  await expect(page.locator("#home-site-menu")).toBeHidden();
});

test("the inner-page three-bar menu opens and closes after navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/technology");
  const trigger = page.locator(".global-menu");
  await expect(trigger).toBeVisible();
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#global-navigation")).toBeVisible();
  await page.locator("#global-navigation").getByRole("link", { name: "Ventures" }).click();
  await expect(page).toHaveURL(/\/ventures$/);
  await expect(page.getByRole("button", { name: "Site menu" })).toHaveAttribute("aria-expanded", "false");
});



test("inner-page navigation dismisses on outside tap and Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/technology");
  const trigger = page.getByRole("button", { name: "Site menu" });
  const menu = page.locator("#global-navigation");
  await trigger.click();
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("link", { name: "Ventures" })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Ventures" })).toHaveCSS("pointer-events", "auto");
  await page.getByRole("button", { name: "Close navigation menu" }).click({ position: { x: 4, y: 4 } });
  await expect(menu).toBeHidden();
  await expect(page.getByRole("button", { name: "Site menu" })).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: "Site menu" }).click();
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.getByRole("button", { name: "Site menu" })).toHaveAttribute("aria-expanded", "false");
});
test("one hamburger menu contains every public destination without a separate overflow menu", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/technology");
  await expect(page.getByRole("button", { name: /More R-Alpha destinations/ })).toHaveCount(0);
  const trigger = page.getByRole("button", { name: "Site menu" });
  await expect(trigger).toBeVisible();
  await trigger.click();
  const menu = page.locator("#global-navigation");
  await expect(menu).toBeVisible();
  await expect(menu.locator(".global-style-shortcuts")).toHaveCount(0);
  await expect(menu.getByRole("link", { name: "CACE · Compute Analysis" })).toHaveCount(1);
  for (const [label, href] of [["CACE · Compute Analysis", "/ventures/cace"], ["Device Health", "/device-health"], ["Help & Support", "/support"], ["Privacy", "/privacy"], ["Security", "/security"], ["Technical Newsroom", "/technology-news"]]) {
    await expect(menu.getByRole("link", { name: label })).toHaveAttribute("href", href);
  }
  await menu.getByRole("link", { name: "Technical Newsroom" }).click();
  await expect(page).toHaveURL(/\/technology-news$/);
});

test("every Lucide icon transforms into the R-Alpha infinity mark on hover and touch", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/technology");
  const icon = page.locator(".global-menu svg");
  await expect(icon).toBeVisible();
  await icon.hover();
  await expect(page.locator(".icon-infinity-overlay")).toHaveClass(/is-visible/);
  await expect(icon).toHaveAttribute("data-infinity-hovered", "true");
  await page.mouse.move(5, 5);
  await expect(page.locator(".icon-infinity-overlay")).not.toHaveClass(/is-visible/);
  await icon.dispatchEvent("pointerdown", { pointerType: "touch", bubbles: true });
  await icon.dispatchEvent("pointerup", { pointerType: "touch", bubbles: true });
  await expect(page.locator(".icon-infinity-overlay")).toHaveClass(/is-visible/);
  await expect(icon).toHaveAttribute("data-infinity-hovered", "true");
});

test("Style editor stays centred in the viewport when opened from footer controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const controls = page.locator(".theme-picker");
  await expect(controls).toBeVisible();
  const depthButton = page.getByRole("button", { name: "Toggle 3D effects" });
  const styleButton = page.getByRole("button", { name: "Open R-Alpha Style Studio" });
  await expect(depthButton).toBeHidden();
  await expect(styleButton).toBeHidden();
  await expect(controls).toHaveCSS("position", "fixed");
  await page.mouse.move(180, 420);
  await expect(depthButton).toBeVisible();
  await expect(styleButton).toBeVisible();
  await styleButton.click();
  const panel = page.getByRole("dialog", { name: "Website appearance settings" });
  await expect(panel).toBeVisible();
  const bounds = await panel.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { top: rect.top, left: rect.left, right: rect.right, bottom: rect.bottom };
  });
  expect(bounds.top).toBeGreaterThanOrEqual(0);
  expect(bounds.left).toBeGreaterThanOrEqual(0);
  expect(bounds.right).toBeLessThanOrEqual(390);
  expect(bounds.bottom).toBeLessThanOrEqual(844);
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});

test("Style studio exposes and activates all seven cinematic reveal presets", async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const controls = page.locator(".theme-picker");
  await expect(controls).toHaveAttribute("data-controls-ready", "true");
  await page.evaluate(() => window.dispatchEvent(new Event("scroll")));
  await expect(controls).toHaveClass(/controls-visible/);
  const styleButton = page.getByRole("button", { name: "Open R-Alpha Style Studio" });
  await expect(styleButton).toBeVisible();
  if (testInfo.project.name === "chromium-mobile") {
    const bounds = await styleButton.boundingBox();
    expect(bounds).not.toBeNull();
    await page.touchscreen.tap(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height / 2);
  } else {
    await styleButton.click();
  }
  const panel = page.getByRole("dialog", { name: "Website appearance settings" });
  await expect(panel).toBeVisible();
  await expect(panel.getByText("Style Studio", { exact: true })).toBeVisible();
  await expect(panel.getByRole("navigation", { name: "Style Studio sections" }).getByRole("button")).toHaveCount(9);
  await panel.locator(".theme-section-index").getByRole("button", { name: /03 Motion/ }).click();
  const presets = [
    ["Logo cutout reveal", "logo-cutout"],
    ["Letter grid reveal", "letter-grid"],
    ["Portfolio zoom reveal", "portfolio-zoom"],
    ["Counter preloader", "counter-preloader"],
    ["Rapid image reveal", "rapid-image"],
    ["Cinematic curtain reveal", "curtain-reveal"],
    ["Cinematic video reveal", "cinematic-video"],
  ] as const;
  for (const [label, value] of presets) {
    const option = panel.getByRole("button", { name: label });
    await expect(option).toBeVisible();
    await option.click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", value);
  }
  await expect(page.locator("html")).toHaveAttribute("data-motion", "cinematic-video");
  await page.keyboard.press("Escape");
});
test("every Style motion preset has a distinct branded preview and remains responsive", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const controls = page.locator(".theme-picker");
  await expect(controls).toHaveAttribute("data-controls-ready", "true");
  await page.evaluate(() => window.dispatchEvent(new Event("scroll")));
  await expect(controls).toHaveClass(/controls-visible/);
  await expect(page.getByRole("button", { name: "Open R-Alpha Style Studio" })).toBeVisible();
  await page.getByRole("button", { name: "Open R-Alpha Style Studio" }).click();
  const panel = page.getByRole("dialog", { name: "Website appearance settings" });
  await expect(panel).toBeVisible();
  await panel.locator(".theme-section-index").getByRole("button", { name: /03 Motion/ }).click();
  const section = panel.locator(".theme-motion-section");
  await expect(section.locator(".theme-effect-live")).toHaveText("37 PRESETS + OFF");
  const options = section.locator(".motion-style-option");
  await expect(options).toHaveCount(38);
  await expect(section.locator(".motion-style-mark")).toHaveCount(38);
  const signatures = await section.locator(".motion-style-demo").evaluateAll((nodes) =>
    nodes.map((node) => getComputedStyle(node).getPropertyValue("--motion-preview-signature").trim())
  );
  expect(new Set(signatures).size).toBe(38);
  const preview = section.locator(".motion-preview-stage");
  await expect(preview).toHaveAttribute("data-motion-preview", "off");
  await section.getByRole("button", { name: "Logo cutout reveal" }).click();
  await expect(preview).toHaveAttribute("data-motion-preview", "logo-cutout");
  const activeSignature = await preview.evaluate((element) => getComputedStyle(element).getPropertyValue("--motion-preview-signature").trim());
  expect(activeSignature).toBe("30");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "logo-cutout");
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const bounds = await section.evaluate((element) => ({
      client: element.clientWidth,
      scroll: element.scrollWidth,
    }));
    expect(bounds.scroll, "motion preview overflows at " + width + "px").toBeLessThanOrEqual(bounds.client + 1);
  }
  await page.keyboard.press("Escape");
});

test("glassmorphism is visibly enabled on navigation and content cards", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => page.locator("html").getAttribute("data-glass")).toBe("liquid");
  const nav = await page.locator(".nav").first().evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      blur: style.backdropFilter || style.getPropertyValue("-webkit-backdrop-filter"),
      background: style.backgroundColor,
      highlight: style.backgroundImage,
    };
  });
  expect(nav.blur).toContain("blur(");
  expect(nav.background).not.toBe("rgba(0, 0, 0, 0)");
  expect(nav.highlight).toContain("radial-gradient");
  const card = await page.locator(".home-destination").first().evaluate((element) => {
    const style = getComputedStyle(element);
    return style.backdropFilter || style.getPropertyValue("-webkit-backdrop-filter");
  });
  expect(card).toContain("blur(");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  const mobileNavBlur = await page.locator(".nav").first().evaluate((element) => getComputedStyle(element).backdropFilter);
  expect(mobileNavBlur).toContain("blur(");
});


test("appearance controls remain usable and do not overlap feedback", async ({ page }, testInfo) => {
  // This covers two viewports and multiple animated UI interactions on slower CI runners.
  test.setTimeout(60_000);
  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const controls = page.locator(".theme-picker");
    await expect(controls).toHaveAttribute("data-controls-ready", "true", { timeout: 15_000 });
    await page.evaluate(() => window.dispatchEvent(new Event("scroll")));
    await expect(controls).toHaveClass(/controls-visible/);
    await expect(page.getByRole("button", { name: "Open R-Alpha Style Studio" })).toBeVisible();
    const feedback = page.locator(".global-footer .footer-feedback-link");
    await expect(controls).toBeVisible();
    await expect(feedback).toHaveCount(1);
    await expect(feedback).toHaveAttribute("href", "/contact?topic=Website%20feedback");
    await expect(feedback).not.toHaveCSS("position", "fixed");
    await expect(page.locator(".feedback-dock, .feedback-float")).toHaveCount(0);

    const controlsBox = await controls.boundingBox();
    expect(controlsBox).not.toBeNull();
    if (viewport.width <= 760) {
      expect(controlsBox!.x).toBeLessThan(viewport.width / 2);
      expect(controlsBox!.x + controlsBox!.width).toBeLessThanOrEqual(viewport.width + 1);
    }

    const styleButton = page.getByRole("button", { name: "Open R-Alpha Style Studio" });
    if (testInfo.project.name === "chromium-mobile") {
      const bounds = await styleButton.boundingBox();
      expect(bounds).not.toBeNull();
      await page.touchscreen.tap(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height / 2);
    } else {
      await styleButton.click();
    }
    const panel = page.getByRole("dialog", { name: "Website appearance settings" });
    await expect(panel).toBeVisible();
    await expect(panel.locator(".theme-option")).toHaveCount(23);
    await expect(panel.locator(".theme-option").first()).toHaveCSS("display", "grid");
    await panel.locator(".theme-section-index").getByRole("button", { name: /09 Typography/ }).click();
    await expect(panel.locator("#ralpha-font-select")).toBeVisible();
    await expect(panel.locator("#ralpha-font-select option")).toHaveCount(32);
    await panel.locator("#ralpha-font-select").selectOption("cormorant", { force: true });
    await expect(page.locator("html")).toHaveAttribute("data-font", "cormorant");
    const panelBox = await panel.evaluate((element) => { const rect = element.getBoundingClientRect(); return { x: rect.x, y: rect.y, width: rect.width, height: rect.height }; });
    expect(panelBox).not.toBeNull();
    expect(panelBox!.x).toBeGreaterThanOrEqual(0);
    expect(panelBox!.y).toBeGreaterThanOrEqual(0);
    expect(panelBox!.x + panelBox!.width).toBeLessThanOrEqual(viewport.width + 1);
    expect(panelBox!.y + panelBox!.height).toBeLessThanOrEqual(viewport.height + 1);
    // WebKit can report the animated settings surface as intercepting this target even after the panel is visible.
    // Force only the test interaction; the following assertions still verify the real theme state update.
    await panel.locator(".theme-section-index").getByRole("button", { name: /01 Themes/ }).click();
    await expect(panel.locator(".theme-option")).toHaveCount(23);
    await expect(panel.locator(".theme-option").first()).toHaveCSS("display", "grid");
    const lightOption = panel.getByRole("button", { name: "Light" });
    await lightOption.scrollIntoViewIfNeeded();
    await lightOption.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    const darkOption = panel.getByRole("button", { name: "Dark" });
    await darkOption.scrollIntoViewIfNeeded();
    await darkOption.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const oceanOption = panel.getByRole("button", { name: "Ocean" });
    await oceanOption.scrollIntoViewIfNeeded();
    await expect(oceanOption).toBeVisible();
    const oceanBounds = await oceanOption.boundingBox();
    const activePanelBounds = await panel.boundingBox();
    const footerBounds = await panel.locator(".theme-picker-footer").boundingBox();
    expect(oceanBounds).not.toBeNull();
    expect(activePanelBounds).not.toBeNull();
    expect(footerBounds).not.toBeNull();
    expect(oceanBounds!.y).toBeGreaterThanOrEqual(activePanelBounds!.y);
    expect(oceanBounds!.y + oceanBounds!.height).toBeLessThanOrEqual(activePanelBounds!.y + activePanelBounds!.height);
    expect(oceanBounds!.y + oceanBounds!.height).toBeLessThanOrEqual(footerBounds!.y);
    if (testInfo.project.name === "chromium-mobile") {
      const bounds = await oceanOption.boundingBox();
      expect(bounds).not.toBeNull();
      await page.touchscreen.tap(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height / 2);
    } else {
      const hitTest = await oceanOption.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const target = document.elementFromPoint(x, y);
        return {
          receivesPointer: Boolean(target && (target === element || element.contains(target))),
          targetTag: target?.tagName || "none",
          targetClass: typeof target?.className === "string" ? target.className : "",
          targetText: target?.textContent?.trim().slice(0, 80) || "",
          optionRect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
          scrollTop: document.querySelector<HTMLElement>(".theme-picker-scroll-content")?.scrollTop ?? -1,
        };
      });
      expect(hitTest.receivesPointer, `Palette hit test: ${JSON.stringify(hitTest)}`).toBeTruthy();
      await oceanOption.click();
    }
    await expect(page.locator("html")).toHaveAttribute("data-theme", "ocean");
    await expect(panel).toBeVisible();
    await panel.getByRole("button", { name: "Done" }).click({ force: true });
    await expect(panel).toBeHidden();
  }
});


test("homepage responsive preview keeps header, hero copy and controls within the viewport", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "chromium-mobile", "The dedicated phone viewport and route suites cover this project; desktop Chromium runs the full 13-width matrix.");
  test.setTimeout(90_000);
  for (const width of [320, 360, 375, 390, 430, 760, 768, 820, 834, 900, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await expect(page.locator(".home-hero h1")).toContainText("Engineering");
    await expect(page.locator(".home-hero .hero-links .primary")).toBeVisible();
    await expect(page.locator(".home-page > .nav")).toBeVisible();
    await expect(page.locator(".home-page > .nav > .brand")).toBeVisible();

    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
      header: document.querySelector(".home-page > .nav")?.getBoundingClientRect(),
      heroCopy: document.querySelector(".home-hero .hero-copy")?.getBoundingClientRect(),
    }));
    expect(dimensions.content, "homepage horizontal overflow at " + width + "px")
      .toBeLessThanOrEqual(dimensions.viewport + 1);
    expect(dimensions.header?.width ?? 0).toBeGreaterThan(0);
    expect(dimensions.heroCopy?.x ?? -1).toBeGreaterThanOrEqual(0);
    expect(dimensions.heroCopy?.right ?? width + 1).toBeLessThanOrEqual(width + 1);
  }
});

test("homepage mobile hero keeps the universe visual below the headline layer", async ({ page }) => {
  for (const width of [320, 360, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const scene = page.locator(".home-hero > .hero-3d-scene");
    await expect(scene).toBeVisible();
    await expect(page.locator(".home-hero .hero-copy")).toBeVisible();
    const styles = await scene.evaluate((element) => {
      const style = getComputedStyle(element);
      return { pointerEvents: style.pointerEvents, opacity: Number(style.opacity), bottom: style.bottom };
    });
    expect(styles.pointerEvents).toBe("none");
    expect(styles.opacity).toBeLessThanOrEqual(0.42);
    expect(styles.bottom).not.toBe("auto");
  }
});


test("public site routes remain responsive and interactive controls stay accessible", async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Run the full route matrix once; mobile and cross-browser smoke suites cover the shared components.");
  test.setTimeout(240_000);
  const routes = [
    "/", "/about", "/accessibility", "/business", "/careers", "/contact", "/cookies",
    "/device-health", "/ecosystem", "/faq", "/innovation-labs", "/intelligence",
    "/investors", "/media", "/news", "/opportunities", "/partnerships", "/privacy",
    "/projects", "/pulse", "/research", "/search", "/security", "/sitemap",
    "/software", "/solutions", "/support", "/technology", "/technology-news",
    "/technology-radar", "/terms", "/updates", "/ventures", "/ventures/aivora",
    "/ventures/fortis", "/ventures/cace", "/ventures/botforge", "/ventures/fortisni",
    "/ventures/cooksy", "/ventures/vayro", "/ventures/r-trade",
    "/ventures/r-alpha-ayurveda", "/ventures/aivora/overview", "/ventures/aivora/capabilities",
    "/ventures/aivora/roadmap", "/pages", "/admin", "/admin/login"
  ];
  const widths = [320, 768, 834, 1024, 1440];
  const internalLinks = new Set<string>();
  const unnamedControls: string[] = [];
  const outsideControls: string[] = [];
  const invalidAnchors: string[] = [];

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of routes) {
      // A previous client-side navigation can occasionally race the next full-page
      // navigation in Chromium. Retry the route load before running its assertions.
      let navigationError: unknown = undefined;
      for (let navigationAttempt = 0; navigationAttempt < 3; navigationAttempt += 1) {
        try {
          await page.goto(path, { waitUntil: "domcontentloaded" });
          navigationError = undefined;
          break;
        } catch (error) {
          navigationError = error;
          await page.waitForLoadState("domcontentloaded").catch(() => undefined);
          await page.waitForTimeout(150 * (navigationAttempt + 1));
        }
      }
      if (navigationError !== undefined) {
        throw new Error("Route navigation failed for " + path + ": " + String(navigationError));
      }
      await expect(page.locator("body"), path + " at " + width + "px").toBeVisible();
      let auditResult;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          auditResult = await page.evaluate(() => {
            const viewport = document.documentElement.clientWidth;
            const content = document.documentElement.scrollWidth;
            const unnamed = [...document.querySelectorAll("button")].filter((button) => {
              const label = button.getAttribute("aria-label") || button.getAttribute("title") || button.innerText || "";
              return !label.trim();
            }).map((button) => location.pathname + " button." + button.className);
            const outside = [...document.querySelectorAll("button, [role=button], a.primary, a.nav-cta")].filter((node) => {
              const style = getComputedStyle(node);
              if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
              const rect = node.getBoundingClientRect();
              return rect.width > 0 && rect.height > 0 && (rect.left < -1 || rect.right > viewport + 1);
            }).map((node) => location.pathname + " " + node.tagName.toLowerCase() + "." + (node as HTMLElement).className);
            const anchors = [...document.querySelectorAll("a")];
            const invalidLinks = anchors.filter((anchor) => {
              const href = anchor.getAttribute("href");
              return !href || !href.trim() || href.trim() === "#";
            }).map((anchor) => location.pathname + " link." + anchor.className);
            const links = anchors.map((anchor) => (anchor as HTMLAnchorElement).getAttribute("href") || "");
            return { viewport, content, unnamed, outside, invalidLinks, links };
          });
          break;
        } catch (error) {
          if (attempt === 2) throw new Error("Responsive audit failed at " + path + " / " + width + "px: " + String(error));
          await page.waitForLoadState("domcontentloaded").catch(() => undefined);
          await page.waitForTimeout(150);
        }
      }
      if (!auditResult) throw new Error("Responsive audit did not return results at " + path + " / " + width + "px");
      expect(auditResult.content, path + " horizontal overflow at " + width + "px")
        .toBeLessThanOrEqual(auditResult.viewport + 1);
      expect(auditResult.outside, path + " visible controls outside viewport at " + width + "px").toEqual([]);
      if (width === 320) {
        unnamedControls.push(...auditResult.unnamed);
        outsideControls.push(...auditResult.outside);
        invalidAnchors.push(...auditResult.invalidLinks);
        for (const href of auditResult.links) {
          if (href.startsWith("/") && !href.startsWith("//") && !href.startsWith("/api/") && !href.startsWith("/#")) {
            internalLinks.add(href.split("#")[0]);
          }
        }
      }
    }
  }

  expect(unnamedControls, "buttons without an accessible name").toEqual([]);
  expect(outsideControls, "visible interactive controls outside the viewport").toEqual([]);
  expect(invalidAnchors, "links without a working destination").toEqual([]);
  for (const href of internalLinks) {
    const response = await request.get(href);
    expect(response.status(), "internal link " + href).toBeLessThan(400);
  }
});


test("the animated universe remains interactive on desktop and tablet without intercepting phone taps", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "chromium-mobile", "The desktop browser matrix covers pointer behavior at touch-sized viewports.");
  test.setTimeout(90_000);
  for (const width of [1440, 1280, 1024, 900, 834, 820, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const scene = page.locator(".home-hero .hero-3d-scene");
    await expect(scene).toBeVisible();
    await expect(scene).toHaveAttribute("data-webgl", /^(active|lightweight|unavailable)$/, { timeout: 20_000 });
    const { pointerEvents, webglState } = await scene.evaluate((element) => ({
      pointerEvents: getComputedStyle(element).pointerEvents,
      webglState: element.getAttribute("data-webgl"),
    }));
    const expectedPointerEvents = width <= 820 || webglState !== "active" ? "none" : "auto";
    expect(pointerEvents, "universe pointer behavior at " + width + "px (" + webglState + ")").toBe(expectedPointerEvents);
  }
});


test("the universe keeps a visible CSS fallback when WebGL is data-saving or reduced", async ({ page }) => {
  test.setTimeout(60_000);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "connection", {
      configurable: true,
      value: { saveData: true },
    });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const scene = page.locator(".home-hero .hero-3d-scene");
  await expect(scene).toHaveAttribute("data-webgl", "lightweight");
  const fallback = await scene.evaluate((element) => {
    const globe = getComputedStyle(element, "::before");
    const orbit = getComputedStyle(element, "::after");
    return {
      globeContent: globe.content,
      globeWidth: Number.parseFloat(globe.width),
      globeBackground: globe.backgroundImage,
      orbitContent: orbit.content,
      orbitWidth: Number.parseFloat(orbit.width),
      orbitAnimation: orbit.animationName,
    };
  });
  expect(fallback.globeContent).not.toBe("none");
  expect(fallback.globeWidth).toBeGreaterThan(0);
  expect(fallback.globeBackground).not.toBe("none");
  expect(fallback.orbitContent).not.toBe("none");
  expect(fallback.orbitWidth).toBeGreaterThan(0);
  expect(fallback.orbitAnimation).toBe("none");

  await page.setViewportSize({ width: 390, height: 844 });
  const universeToggle = page.locator(".global-universe-toggle");
  const themePicker = page.locator(".theme-picker");
  await expect(universeToggle).toBeVisible();
  const themeBounds = await themePicker.boundingBox();
  const universeBounds = await universeToggle.boundingBox();
  expect(themeBounds).not.toBeNull();
  expect(universeBounds).not.toBeNull();
  expect(themeBounds!.y + themeBounds!.height).toBeLessThan(universeBounds!.y);
  await universeToggle.click();
  await expect(scene).toHaveAttribute("data-universe", "false");
  await expect.poll(() => scene.evaluate((element) => getComputedStyle(element, "::before").opacity)).toBe("0");
  await universeToggle.click();
  await expect(scene).toHaveAttribute("data-universe", "true");
  await expect.poll(() => scene.evaluate((element) => getComputedStyle(element, "::before").opacity)).toBe("1");
});


test("R-Alpha Pulse mood and category controls expose accessible selection groups", async ({ page }) => {
  await page.goto("/pulse");
  const moods = page.getByRole("group", { name: "Choose a mood" });
  const categories = page.getByRole("group", { name: "Filter news by category" });
  await expect(moods).toBeVisible();
  await expect(moods.getByRole("button")).toHaveCount(6);
  await expect(categories).toBeVisible();
  await expect(categories.getByRole("button").first()).toHaveAttribute("aria-pressed", "true");
  await categories.getByRole("button", { name: /Science & Research/ }).click();
  await expect(categories.getByRole("button", { name: /Science & Research/ })).toHaveAttribute("aria-pressed", "true");
});

test("R-Alpha Pulse API returns plain publisher summaries without navigation chrome", async ({ request }) => {
  const response = await request.get("/api/pulse");
  expect(response.ok()).toBeTruthy();
  const payload = await response.json();
  expect(Array.isArray(payload.stories)).toBeTruthy();
  expect(payload.sourcesAvailable).toBeGreaterThan(0);
  expect(payload.stories.length, "reachable publisher feeds should produce parseable stories").toBeGreaterThan(0);
  for (const story of payload.stories) {
    expect(story.title).toBeTruthy();
    expect(story.source).toBeTruthy();
    expect([ "http:", "https:" ]).toContain(new URL(story.url).protocol);
    expect(story.summary ?? "").not.toMatch(/<\s*\/?\s*[a-z][^>]*>/i);
    expect(story.summary ?? "").not.toMatch(/Today[’']s APOD Archive|Submissions Index|APOD Science APOD/i);
  }
});


/* Additional locked navigation and viewport regression coverage from PR #69. */
test("homepage desktop header stays on one stable row at common desktop widths", async ({ page }) => {
  test.setTimeout(90_000);
  for (const width of [1280, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const header = page.locator(".home-page > .nav");
    const primary = page.locator(".home-page > .nav > .home-main-nav");
    const actions = page.locator(".home-page > .nav > .nav-actions");
    await expect(header).toBeVisible();
    await expect(primary).toHaveCount(0);
    await expect(actions.locator(".home-menu-button")).toBeVisible();
    await expect(actions.locator(".nav-cta")).toHaveCount(0);
    await actions.locator(".home-menu-button").click();
    const menu = page.locator("#home-site-menu");
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link", { name: "Technical Newsroom" })).toBeVisible();
  }
});

test("homepage tablet and mobile use the dedicated compact navigation", async ({ page }) => {
  test.setTimeout(90_000);
  for (const width of [1024, 820, 760, 430, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const primary = page.locator(".home-page > .nav > .home-main-nav");
    const trigger = page.locator(".home-page > .nav > .nav-actions > .home-menu-button");
    await expect(primary, "primary nav should collapse at " + width + "px").toBeHidden();
    await expect(trigger, "menu trigger should be available at " + width + "px").toBeVisible();
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content, "horizontal overflow at " + width + "px").toBeLessThanOrEqual(dimensions.viewport + 1);
  }
});


test("visible interactive controls stay inside the viewport on key page types", async ({ page }) => {
  test.setTimeout(90_000);
  for (const viewport of [{ width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 390, height: 844 }, { width: 320, height: 720 }]) {
    for (const path of ["/", "/ventures", "/technology", "/contact", "/pulse"]) {
      await page.setViewportSize(viewport);
      await page.goto(path);
      const overflow = await page.evaluate(() => ({
        width: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }));
      expect(overflow.scrollWidth, path + " horizontal overflow at " + viewport.width).toBeLessThanOrEqual(overflow.width + 1);
      const outside = await page.locator("button:visible, [role=button]:visible, a.primary:visible, a.nav-cta:visible").evaluateAll((nodes) =>
        nodes.filter((node) => {
          const rect = node.getBoundingClientRect();
          return rect.width > 0 && (rect.left < -1 || rect.right > document.documentElement.clientWidth + 1);
        }).length
      );
      expect(outside, path + " has controls outside the viewport at " + viewport.width).toBe(0);
    }
  }
});

test("all-page destination links stay hidden until the hamburger is opened", async ({ page }) => {
  await page.goto("/");
  const panel = page.locator("#home-site-menu");
  await expect(panel).toBeHidden();
  await expect(panel.locator('a[href="/technology"]')).toHaveCount(1);
  await expect(panel.getByRole("link", { name: "Technology" })).toBeHidden();
  await page.getByRole("button", { name: "Site menu" }).click();
  await expect(panel).toBeVisible();
  await expect(panel.locator('a[href="/technology"]')).toBeVisible();
  await expect(panel.getByRole("link", { name: "Technical Newsroom" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});


test("R-Alpha Pulse featured-news carousel displays thumbnails and slides both ways", async ({ page }) => {
  const stories = Array.from({ length: 8 }, (_, index) => ({
    id: `featured-${index + 1}`,
    title: `Featured story ${index + 1}`,
    summary: `A deterministic newsroom fixture for carousel interaction ${index + 1}.`,
    url: `https://publisher.example/stories/${index + 1}`,
    imageUrl: `https://images.example.test/story-${index + 1}.svg`,
    source: "Test Publisher",
    category: "Technology",
    publishedAt: "2026-12-20T06:00:00Z",
  }));
  await page.route("**/api/pulse", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ stories, games: [], updatedAt: "2026-12-20T06:00:00Z", sourcesAvailable: 1, sourcesChecked: 1 }),
  }));
  await page.route("https://images.example.test/**", (route) => route.fulfill({
    status: 200,
    contentType: "image/svg+xml",
    body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><rect width="16" height="9" fill="#c8a96a"/></svg>',
  }));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pulse");
  const track = page.locator(".pulse-featured-track");
  await expect(page.getByRole("region", { name: "Featured news thumbnails" })).toBeVisible();
  await expect(track.locator(".pulse-featured-card")).toHaveCount(8);
  await expect(track.locator("img")).toHaveCount(8);

  const before = await track.evaluate((element) => element.scrollLeft);
  await page.getByRole("button", { name: "Next featured stories" }).click();
  await expect.poll(() => track.evaluate((element) => element.scrollLeft)).toBeGreaterThan(before + 100);
  const afterNext = await track.evaluate((element) => element.scrollLeft);

  await page.getByRole("button", { name: "Previous featured stories" }).click();
  await expect.poll(() => track.evaluate((element) => element.scrollLeft)).toBeLessThan(afterNext - 100);
});


test("R-Alpha Pulse renders its dedicated infinity-orbit animation and mood controls", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pulse");
  const orbit = page.locator(".pulse-orbit-art");
  const infinity = page.locator(".pulse-orbit-core");
  await expect(orbit).toBeVisible();
  await expect(infinity).toBeVisible();
  await expect(page.locator(".pulse-hero h1")).toContainText("Pulse.");
  await expect(page.locator(".pulse-mood-card")).toHaveCount(6);
  const animationName = await infinity.evaluate((element) => getComputedStyle(element).animationName);
  expect(animationName).toBe("pulse-infinity-breathe");
  await page.getByRole("button", { name: /Focused/ }).click();
  await expect(page.getByRole("button", { name: /Focused/ })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /Curious/ }).click();
  await expect(page.getByRole("button", { name: /Curious/ })).toHaveAttribute("aria-pressed", "true");
});

test("R-Alpha Pulse respects reduced motion and remains usable on narrow screens", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/pulse");
    await expect(page.locator(".pulse-orbit-core")).toBeVisible();
    const motion = await page.locator(".pulse-orbit-core").evaluate((element) => getComputedStyle(element).animationName);
    expect(motion).toBe("none");
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content, "Pulse overflows at " + width + "px").toBeLessThanOrEqual(dimensions.viewport + 1);
    await expect(page.getByRole("button", { name: /Refresh/ })).toBeVisible();
  }
});

test("R-Alpha Pulse API returns attributed stories and feed health metadata", async ({ request }) => {
  const response = await request.get("/api/pulse");
  expect(response.ok()).toBeTruthy();
  const payload = await response.json();
  expect(Array.isArray(payload.stories)).toBeTruthy();
  expect(typeof payload.updatedAt).toBe("string");
  expect(typeof payload.sourcesAvailable).toBe("number");
  expect(typeof payload.sourcesChecked).toBe("number");
  for (const story of payload.stories) {
    expect(story.title).toBeTruthy();
    expect(story.source).toBeTruthy();
    expect(["http:", "https:"]).toContain(new URL(story.url).protocol);
    expect(story.summary ?? "").not.toMatch(/<\s*\/?\s*[a-z][^>]*>/i);
    expect(story.summary ?? "").not.toMatch(/Today[’']s APOD Archive|Submissions Index|APOD Science APOD/i);
  }
});


test("one three-bar navigation contains destinations on desktop and mobile", async ({ page }) => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/technology-news");
    await expect(page.getByRole("button", { name: /More R-Alpha destinations/ })).toHaveCount(0);
    const trigger = page.getByRole("button", { name: "Site menu" });
    await expect(trigger).toBeVisible();
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const menu = page.locator("#global-navigation");
    await expect(menu).toBeVisible();
    const pulseLink = menu.getByRole("link", { name: "R-Alpha Pulse" });
    await expect(pulseLink).toBeVisible();
    await pulseLink.click();
    await expect(page).toHaveURL(/\/pulse$/);
    await expect(page.locator(".pulse-hero h1")).toContainText("Pulse.");
  }
});


test("Motion Lab presents all 47 original previews and applies a selected style", async ({ page }) => {
  await page.goto("/motion-lab");
  await expect(page.getByRole("heading", { name: /Motion, made visible/i })).toBeVisible();
  await expect(page.locator(".motion-lab-card")).toHaveCount(47);
  for (const effect of ["button-squeeze", "loading-shimmer", "basket-fly", "sticky-book-bar", "instant-form-trick", "sliding-tabs", "count-up-numbers", "scroll-reveal", "send-to-sent", "filling-heart"]) {
    await expect(page.locator(`.motion-lab-art[data-effect="${effect}"]`), effect + " preview").toHaveCount(1);
  }
  await expect(page.locator('.motion-lab-art[data-effect="logo-cutout"]')).toHaveCount(1);
  await page.getByRole("button", { name: "Brand reveal" }).click();
  await expect(page.locator(".motion-lab-card")).toHaveCount(2);
  await page.getByRole("button", { name: "All", exact: true }).click();
  await page.locator(".motion-lab-card").filter({ hasText: "Logo cutout reveal" }).locator(".motion-lab-apply").click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "logo-cutout");
  await expect(page.locator(".motion-lab-card").filter({ hasText: "Logo cutout reveal" }).locator(".motion-lab-apply")).toContainText("Applied to this device");
});

test("Motion Lab cards and responsive R-Alpha stickers fit narrow mobile screens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/motion-lab");
  await expect(page.locator(".motion-lab-card").first()).toBeVisible();
  await expect(page.locator(".motion-lab-sticker").first()).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});


test("Experience Studio exposes all eight destinations and labels planned services", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/experience");
  await expect(page.getByRole("heading", { name: /Technology you can explore/i })).toBeVisible();
  await expect(page.locator(".experience-card")).toHaveCount(8);
  await expect(page.locator(".experience-card").filter({ hasText: "Client Collaboration" }).locator('[data-state="IN DEVELOPMENT"]')).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});


test("the same R-Alpha ecosystem signature is present on the homepage and inner pages", async ({ page }) => {
  for (const path of ["/", "/pulse", "/ventures", "/contact", "/technology-news"]) {
    await page.goto(path);
    const header = path === "/" ? page.locator(".home-page > .nav") : page.locator(".global-nav");
    await expect(header, "header on " + path).toBeVisible();
    await expect(header.locator(".brand, .global-brand").first()).toBeVisible();
    await expect(header.locator(".home-nav-context, .global-nav-context").first()).toBeVisible();
    await expect(header.getByRole("button", { name: "Site menu" })).toBeVisible();
  }
});

test("R-Alpha Pulse renders publisher stories in the initial page response", async ({ page }) => {
  const response = await page.goto("/pulse");
  expect(response?.ok()).toBeTruthy();
  await expect(page.locator(".pulse-story").first()).toBeVisible({ timeout: 15_000 });
  expect(await page.locator(".pulse-story").count()).toBeGreaterThan(0);
  await expect(page.locator(".pulse-live-line")).not.toContainText("CONNECTING TO SOURCES");
});

test("Cursor Studio renders the selected custom pointer and interactive hover state", async ({ page }) => {
  test.skip(test.info().project.name === "chromium-mobile", "Custom pointer styles are for fine-pointer devices; touch interactions remain native.");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".theme-picker")).toHaveAttribute("data-controls-ready", "true", { timeout: 15_000 });
  await page.evaluate(() => window.dispatchEvent(new Event("scroll")));
  const styleTrigger = page.getByRole("button", { name: "Open R-Alpha Style Studio" });
  await expect(styleTrigger).toBeVisible({ timeout: 15_000 });
  await styleTrigger.click();
  const panel = page.locator(".theme-picker-panel");
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: /Cursor/ }).click();
  await panel.getByLabel("Cursor design").selectOption("infinity");
  await page.mouse.move(260, 260);
  const cursor = page.locator(".ralpha-custom-cursor");
  await expect(cursor).toHaveAttribute("data-style", "infinity");
  await expect(cursor).toHaveClass(/is-visible/);
  await expect.poll(() => cursor.evaluate(element => getComputedStyle(element, "::before").content)).toBe('"∞"');
  await page.getByRole("link", { name: "Discover R-Alpha" }).hover();
  await expect(cursor).toHaveAttribute("data-hovering", "true");
});

test("touch devices receive selected cursor feedback without replacing native gestures", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "This regression is specific to coarse-pointer touch devices.");
  await page.addInitScript(() => window.localStorage.setItem("ralpha-cursor-style", "infinity"));
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.cursor)).toBe("infinity");
  await expect(page.locator(".ralpha-touch-cursor")).toHaveCount(1);
  const tapCursor = page.locator(".ralpha-touch-cursor");
  await page.touchscreen.tap(140, 180);
  await expect(tapCursor).toHaveAttribute("data-style", "infinity");
  await expect.poll(() => tapCursor.evaluate(element => element.style.transform)).toContain("140px");
  await expect(tapCursor).toHaveClass(/is-active/, { timeout: 1500 });
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).cursor)).not.toBe("none");
});


test("Style Studio theme changes unfold slowly from the exact selected control", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const controls = page.locator(".theme-picker");
  await expect(controls).toHaveAttribute("data-controls-ready", "true");
  await page.evaluate(() => window.dispatchEvent(new Event("scroll")));
  const trigger = page.getByRole("button", { name: "Open R-Alpha Style Studio" });
  await expect(trigger).toBeVisible();
  await trigger.click();
  const panel = page.getByRole("dialog", { name: "Website appearance settings" });
  await expect(panel).toBeVisible();
  const light = panel.getByRole("button", { name: "Light" });
  const bounds = await light.boundingBox();
  expect(bounds).not.toBeNull();
  await light.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const origin = await page.evaluate(() => ({
    active: document.documentElement.dataset.styleFlow,
    x: document.documentElement.style.getPropertyValue("--style-origin-x"),
    y: document.documentElement.style.getPropertyValue("--style-origin-y"),
    duration: getComputedStyle(document.documentElement, "::before").animationDuration,
    pointerEvents: getComputedStyle(document.documentElement, "::before").pointerEvents,
  }));
  expect(origin.active).toBe("on");
  expect(origin.duration).toBe("1.65s");
  expect(origin.pointerEvents).toBe("none");
  expect(Number.parseFloat(origin.x)).toBeGreaterThan(bounds!.x - 2);
  expect(Number.parseFloat(origin.x)).toBeLessThan(bounds!.x + bounds!.width + 2);
  expect(Number.parseFloat(origin.y)).toBeGreaterThan(bounds!.y - 2);
  expect(Number.parseFloat(origin.y)).toBeLessThan(bounds!.y + bounds!.height + 2);
  await expect.poll(() => page.locator("html").getAttribute("data-style-flow"), { timeout: 500 }).toBe("on");
  await expect.poll(() => page.locator("html").getAttribute("data-style-flow"), { timeout: 4_000 }).toBeNull();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
