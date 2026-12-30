import { expect, test } from "@playwright/test";
import { safeWebsiteUrl } from "../../src/lib/website-url";

test("venture website destinations accept only safe HTTP and HTTPS URLs", () => {
  expect(safeWebsiteUrl("https://example.com")).toBe("https://example.com/");
  expect(safeWebsiteUrl("http://example.com/path")).toBe("http://example.com/path");
  expect(safeWebsiteUrl("javascript:alert(1)")).toBeNull();
  expect(safeWebsiteUrl("//example.com")).toBeNull();
  expect(safeWebsiteUrl("https://user:password@example.com")).toBeNull();
  expect(safeWebsiteUrl(null)).toBeNull();
});
