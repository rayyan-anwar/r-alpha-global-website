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
  const pattern = /href=["'](\\/[^"'#?]*)/g;
  for (const match of source.matchAll(pattern)) {
    const hrefPath = match[1] || "/";
    if (!routeExists(hrefPath)) missing.push({ file: path.relative(root, file), href: hrefPath });
  }
}

const profileFile = path.join(appRoot, "ventures", "[slug]", "page.tsx");
if (!existsSync(profileFile)) {
  missing.push({ file: "src/app/ventures/[slug]/page.tsx", href: "dynamic venture route" });
} else {
  const profiles = readFileSync(profileFile, "utf8");
  const slugs = [...profiles.matchAll(/^"([^"]+)":\\{/gm)].map((match) => match[1]);
  if (slugs.length !== 8) missing.push({ file: path.relative(root, profileFile), href: `expected 8 venture profiles, found ${slugs.length}` });
}

if (missing.length) {
  console.error("Internal route verification failed:");
  for (const item of missing) console.error(`- ${item.file}: ${item.href}`);
  process.exit(1);
}
console.log(`Verified ${routes.size} app routes, internal literal links and 8 venture profiles.`);
