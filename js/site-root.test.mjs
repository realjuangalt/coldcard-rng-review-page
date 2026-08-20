import { test } from "node:test";
import assert from "node:assert/strict";
import { SITE_ROOT, siteHref, siteRootFrom } from "./site-root.js";

test("project Pages: assets stay under the repo, not github.io/css", () => {
  const root = siteRootFrom("https://alice.github.io/coldcard-rng-review/js/site-root.js");
  assert.equal(root.href, "https://alice.github.io/coldcard-rng-review/");
  assert.equal(
    siteHref("css/page.css", root),
    "https://alice.github.io/coldcard-rng-review/css/page.css"
  );
  assert.equal(siteHref("/index.html", root), "https://alice.github.io/coldcard-rng-review/index.html");
});

test("user or custom-domain Pages: root is the host", () => {
  const user = siteRootFrom("https://alice.github.io/js/site-root.js");
  assert.equal(siteHref("index.html", user), "https://alice.github.io/index.html");
  const custom = siteRootFrom("https://seed.example/js/site-root.js");
  assert.equal(siteHref("index.html", custom), "https://seed.example/index.html");
});

test("cache-bust query on the module URL does not change the site root", () => {
  const root = siteRootFrom("https://alice.github.io/coldcard-rng-review/js/site-root.js?v=1");
  assert.equal(root.href, "https://alice.github.io/coldcard-rng-review/");
});

test("this checkout resolves into the repo tree", () => {
  assert.match(SITE_ROOT.href, /\/$/);
  assert.match(siteHref("css/page.css"), /css\/page\.css$/);
  assert.equal(siteHref("css/page.css").includes("/js/css/"), false);
});
