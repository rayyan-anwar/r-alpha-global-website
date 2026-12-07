import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const appRoot = path.join(root, "src", "app");
const routeFiles = [];

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name === "page.tsx") routeFiles.push(full);
  }
}
walk(appRoot);

const routes = new Set(routeFiles.map((file) => {
  const relative = path.relative(appRoot, path.dirname(file)).split(path.sep).join("/");
  return relative ? "/" + relative : "/";
}));
const routeExists = (urlPath) => routes.has(urlPath) ||
  [...routes].some((route) => route.includes("[") && urlPath.startsWith(route.split("/[" )[0] + "/"));

const sourceFiles = [
  ...routeFiles,
  path.join(root, "src", "components", "site-navigation.tsx"),
];
const missing = [];
for (const file of sourceFiles) {
  const source = readFileSync(file, "utf8");
  const pattern = /href=["']([/][^"'#?]*)/g;
  for (const match of source.matchAll(pattern)) {
    const hrefPath = match[1] || "/";
    if (!routeExists(hrefPath)) missing.push({ file: path.relative(root, file), href: hrefPath });
  }
}

const profileRouteFile = path.join(appRoot, "ventures", "[slug]", "page.tsx");
const ventureContentFile = path.join(root, "src", "lib", "venture-content.ts");
if (!existsSync(profileRouteFile)) {
  missing.push({ file: "src/app/ventures/[slug]/page.tsx", href: "dynamic venture route" });
}
if (!existsSync(ventureContentFile)) {
  missing.push({ file: "src/lib/venture-content.ts", href: "venture content registry" });
} else {
  // Venture records live in venture-content.ts, not in the dynamic route component.
  // Accept both identifier keys (aivora) and quoted hyphenated keys ("r-trade").
  const profiles = readFileSync(ventureContentFile, "utf8");
  const slugs = [...profiles.matchAll(/^  "?([a-z0-9-]+)"?: \\{$/gm)].map((match) => match[1]);
  const expectedSlugs = ["aivora", "fortis", "cace", "botforge", "fortisni", "cooksy", "vayro", "r-trade", "r-alpha-ayurveda"];
  const actual = new Set(slugs);
  const absent = expectedSlugs.filter((slug) => !actual.has(slug));
  const unexpected = slugs.filter((slug) => !expectedSlugs.includes(slug));
  if (slugs.length !== expectedSlugs.length || absent.length || unexpected.length) {
    missing.push({
      file: path.relative(root, ventureContentFile),
      href: `expected 9 venture profiles; found ${slugs.length}. Missing: ${absent.join(", ") || "none"}. Unexpected: ${unexpected.join(", ") || "none"}.`,
    });
  }
  for (const section of ["overview", "capabilities", "roadmap"]) {
    const count = [...profiles.matchAll(new RegExp(`^      ${section}: page\\(`, "gm"))].length;
    if (count !== expectedSlugs.length) {
      missing.push({
        file: path.relative(root, ventureContentFile),
        href: `expected 9 ${section} pages, found ${count}`,
      });
    }
  }
}

if (missing.length) {
  console.error("Internal route verification failed:");
  for (const item of missing) console.error(`- ${item.file}: ${item.href}`);
  process.exit(1);
}
console.log(`Verified ${routes.size} app routes, internal literal links and 9 venture profiles.`);
