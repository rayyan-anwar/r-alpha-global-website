import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("homepage links to its dedicated section pages", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
  for (const path of ["/technology", "/innovation-labs", "/research", "/business", "/ventures", "/software", "/careers", "/contact", "/about", "/intelligence", "/technology-radar", "/projects", "/opportunities"]) {
    await expect(page.locator(`a[href="${path}"]`).first()).toBeAttached();
  }
});

test("the homepage keeps Universe control in the global dock and avoids duplicate floating controls", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".orbital-universe-ui")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Universe/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Explore ventures/ }).first()).toHaveAttribute("href", "/ventures");
  await expect(page.getByRole("button", { name: "Explore ventures" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Universe: On/ })).toHaveCount(0);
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
  const search = page.locator('input[type="search"][aria-label="Search website pages"]');
  await expect(search).toBeVisible();
  await search.fill("research");
  await expect(page.getByRole("link", { name: /Research.*Explore|Research.*Open page/i }).first()).toBeVisible();
  await search.fill("no-such-destination");
  await expect(page.locator(".search-results .home-destination")).toHaveCount(0);
  await expect(page.locator(".search-results + .admin-warning")).toContainText("No matching pages");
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
  for (const path of ["/", "/ventures", "/about", "/contact", "/accessibility", "/pulse"]) {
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
  test.setTimeout(120_000);
  for (const width of [320, 360, 375, 390]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/", "/technology", "/innovation-labs", "/research", "/business", "/ventures", "/software", "/careers", "/contact", "/about", "/intelligence", "/technology-radar", "/projects", "/opportunities", "/pulse", "/ventures/aivora"]) {
      await page.goto(path);
      await expect(page.locator("body")).toBeVisible();
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(dimensions.content, path + " overflows at " + width + "px").toBeLessThanOrEqual(dimensions.viewport + 1);
      const outsideControls = await page.locator("button, [role=button], a.primary, a.nav-cta").evaluateAll((nodes) =>
        nodes.filter((node) => {
          const style = getComputedStyle(node);
          if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
          const rect = node.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && (rect.left < -1 || rect.right > document.documentElement.clientWidth + 1);
        }).length
      );
      expect(outsideControls, path + " has a visible control outside the viewport at " + width + "px").toBe(0);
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
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  const menu = page.locator("#home-site-menu");
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "Technical Newsroom" }).click();
  await expect(page).toHaveURL(/\/technology-news$/);
});

test("homepage hamburger menu dismisses on outside tap and Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Open site menu" });
  const menu = page.locator("#home-site-menu");
  await trigger.click();
  await expect(menu).toBeVisible();
  const newsroomLink = menu.getByRole("link", { name: "Technical Newsroom" });
  await expect(newsroomLink).toBeVisible();
  await expect(newsroomLink).toHaveCSS("pointer-events", "auto");
  await page.getByRole("button", { name: "Close navigation menu" }).click({ position: { x: 4, y: 4 } });
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Open site menu" }).click();
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Open site menu" }).click();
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
  await expect(page.getByRole("button", { name: "Open site menu" })).toHaveAttribute("aria-expanded", "false");
});



test("inner-page navigation dismisses on outside tap and Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/technology");
  const trigger = page.getByRole("button", { name: "Open site menu" });
  const menu = page.locator("#global-navigation");
  await trigger.click();
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("link", { name: "Ventures" })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Ventures" })).toHaveCSS("pointer-events", "auto");
  await page.getByRole("button", { name: "Close navigation menu" }).click({ position: { x: 4, y: 4 } });
  await expect(menu).toBeHidden();
  await expect(page.getByRole("button", { name: "Open site menu" })).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: "Open site menu" }).click();
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.getByRole("button", { name: "Open site menu" })).toHaveAttribute("aria-expanded", "false");
});
test("the three-dot destinations menu opens and its links navigate", async ({ page }) => {
  await page.goto("/technology");
  const trigger = page.getByRole("button", { name: "More R-Alpha destinations" });
  await expect(trigger).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  const menu = page.locator("#global-quick-menu-panel");
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("link", { name: "Technical Newsroom" })).toHaveAttribute("href", "/technology-news");
  await menu.getByRole("link", { name: "Technical Newsroom" }).click();
  await expect(page).toHaveURL(/\/technology-news$/);
});

test("Style editor stays centred in the viewport when opened from footer controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const controls = page.locator(".theme-picker");
  await expect(controls).toBeVisible();
  await expect(page.getByRole("button", { name: "Toggle 3D effects" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Choose website style" })).toBeVisible();
  await expect(controls).toHaveCSS("position", "fixed");
  await page.getByRole("button", { name: "Choose website style" }).click();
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

test("glassmorphism is visibly enabled on navigation and content cards", async ({ page }) => {
  await page.goto("/");
  const nav = await page.locator(".nav").first().evaluate((element) => {
    const style = getComputedStyle(element);
    return { blur: style.backdropFilter || style.getPropertyValue("-webkit-backdrop-filter"), background: style.backgroundColor };
  });
  expect(nav.blur).toContain("blur(");
  expect(nav.background).not.toBe("rgba(0, 0, 0, 0)");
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


test("appearance controls remain usable and do not overlap feedback", async ({ page }) => {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const controls = page.locator(".theme-picker");
    const feedback = page.locator(".feedback-float");
    await expect(controls).toBeVisible();
    await expect(page.getByRole("button", { name: "Choose website style" })).toBeVisible();
    await expect(feedback).toBeVisible();

    const [controlsBox, feedbackBox] = await Promise.all([controls.boundingBox(), feedback.boundingBox()]);
    expect(controlsBox).not.toBeNull();
    expect(feedbackBox).not.toBeNull();
    expect(controlsBox!.y + controlsBox!.height <= feedbackBox!.y || feedbackBox!.y + feedbackBox!.height <= controlsBox!.y).toBeTruthy();
    if (viewport.width <= 760) {
      expect(controlsBox!.x).toBeLessThan(viewport.width / 2);
      expect(controlsBox!.x + controlsBox!.width).toBeLessThanOrEqual(viewport.width + 1);
    }

    await page.getByRole("button", { name: "Choose website style" }).click();
    const panel = page.getByRole("dialog", { name: "Website appearance settings" });
    await expect(panel).toBeVisible();
    await expect(panel.locator(".theme-option")).toHaveCount(21);
    await expect(panel.locator("#ralpha-font-select")).toBeVisible();
    const panelBox = await panel.evaluate((element) => { const rect = element.getBoundingClientRect(); return { x: rect.x, y: rect.y, width: rect.width, height: rect.height }; });
    expect(panelBox).not.toBeNull();
    expect(panelBox!.x).toBeGreaterThanOrEqual(0);
    expect(panelBox!.y).toBeGreaterThanOrEqual(0);
    expect(panelBox!.x + panelBox!.width).toBeLessThanOrEqual(viewport.width + 1);
    expect(panelBox!.y + panelBox!.height).toBeLessThanOrEqual(viewport.height + 1);
    // WebKit can report the animated settings surface as intercepting this target even after the panel is visible.
    // Force only the test interaction; the following assertions still verify the real theme state update.
    await panel.getByRole("button", { name: "Ocean" }).click({ force: true });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "ocean");
    await expect(panel).toBeVisible();
    await panel.getByRole("button", { name: "Done" }).click({ force: true });
    await expect(panel).toBeHidden();
  }
});


test("homepage desktop header stays on one stable row at common desktop widths", async ({ page }) => {
  for (const width of [1280, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const header = page.locator(".home-page > .nav");
    const primary = page.locator(".home-page > .nav > .home-main-nav");
    const actions = page.locator(".home-page > .nav > .nav-actions");
    await expect(header).toBeVisible();
    await expect(primary).toBeVisible();
    await expect(primary).toHaveCSS("flex-wrap", "nowrap");
    await expect(page.locator(".home-page > .nav > .home-main-nav > a:nth-child(n+6)").first()).toBeHidden();
    await expect(page.locator(".home-page > .nav > .home-main-nav > a:last-child")).toBeHidden();
    await expect(actions.locator(".nav-cta")).toBeVisible();
    await expect(actions.locator(".home-menu-button")).toBeVisible();
    const positions = await primary.locator("a:visible").evaluateAll((links) =>
      links.map((link) => Math.round(link.getBoundingClientRect().top))
    );
    expect(new Set(positions).size, "desktop navigation wrapped at " + width + "px").toBeLessThanOrEqual(1);
  }
});

test("homepage tablet and mobile use the dedicated compact navigation", async ({ page }) => {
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
  await page.getByRole("button", { name: "Open site menu" }).click();
  await expect(panel).toBeVisible();
  await expect(panel.locator('a[href="/technology"]')).toBeVisible();
  await expect(panel.getByRole("link", { name: "Technical Newsroom" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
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


test("the three-dot destination menu opens above page layers and its links navigate", async ({ page }) => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/technology-news");
    const trigger = page.getByRole("button", { name: "More R-Alpha destinations" });
    await expect(trigger).toBeVisible();
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const pulseLink = page.getByRole("link", { name: "R-Alpha Pulse · Live News" });
    await expect(pulseLink).toBeVisible();
    await pulseLink.click();
    await expect(page).toHaveURL(/\/pulse$/);
    await expect(page.locator(".pulse-hero h1")).toContainText("Pulse.");
  }
});
