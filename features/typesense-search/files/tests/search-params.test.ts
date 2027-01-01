import assert from "node:assert/strict";
import { test } from "node:test";

import { hasFilters, parseSearchParams } from "../src/lib/search/search-params.ts";

void test("reads search term, filters and page", () => {
	const params = parseSearchParams(
		new URLSearchParams("q=+map+&kind=Map&kind=Letter&from=-50&to=1900&page=2"),
	);

	assert.deepEqual(params, {
		facets: { kind: ["Map", "Letter"], places: [] },
		from: -50,
		page: 2,
		q: "map",
		to: 1900,
	});
	assert.equal(hasFilters(params), true);
});

void test("ignores invalid values", () => {
	const params = parseSearchParams(new URLSearchParams("from=a&to=1.5&page=0"));

	assert.deepEqual(params, {
		facets: { kind: [], places: [] },
		from: null,
		page: 1,
		q: "",
		to: null,
	});
	assert.equal(hasFilters(params), false);
});
