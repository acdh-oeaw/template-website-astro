import assert from "node:assert/strict";
import { test } from "node:test";

import { prefixHref } from "../src/lib/navigation/prefix-href.ts";

const localePrefix = "en";

void test("adds locale prefix and trailing slash to the pathname only", () => {
	const expected = {
		"/": "/en/",
		"/about": "/en/about/",
		"/about/": "/en/about/",
		"/about#team": "/en/about/#team",
		"/about/#team": "/en/about/#team",
		"/about?q=1": "/en/about/?q=1",
		"/about?v=1.2": "/en/about/?v=1.2",
		"/about?next=/a/b": "/en/about/?next=/a/b",
		"/about?q=1#team": "/en/about/?q=1#team",
		"/about#a?b": "/en/about/#a?b",
		"/?q=1": "/en/?q=1",
		"/rss.xml": "/en/rss.xml",
		"/rss.xml?q=1": "/en/rss.xml?q=1",
	};

	for (const [href, result] of Object.entries(expected)) {
		assert.equal(prefixHref(href, { localePrefix }), result);
	}
});

void test("adds base path with or without slashes", () => {
	for (const basePath of ["base", "/base", "/base/"]) {
		assert.equal(prefixHref("/", { basePath, localePrefix }), "/base/en/");
		assert.equal(prefixHref("/about#team", { basePath, localePrefix }), "/base/en/about/#team");
		assert.equal(prefixHref("/icon.svg", { basePath }), "/base/icon.svg");
	}

	assert.equal(prefixHref("/about", { basePath: "/", localePrefix }), "/en/about/");
});

void test("does not add a trailing slash without locale", () => {
	assert.equal(prefixHref("/keystatic", {}), "/keystatic");
	assert.equal(prefixHref("/", {}), "/");
});

void test("does not change relative and external hrefs", () => {
	for (const href of [
		"",
		"#team",
		"?q=1",
		"about",
		"https://example.org/about#team",
		"//example.org/about",
		"mailto:info@example.org",
	]) {
		assert.equal(prefixHref(href, { basePath: "/base", localePrefix }), href);
	}
});
