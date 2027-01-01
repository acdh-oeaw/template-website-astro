import { createTypesenseSearchClient } from "@acdh-oeaw/typesense-lib";

import { recordsCollection } from "@/lib/search/collection";
import type { RecordSearchParams } from "@/lib/search/search-params";

const perPage = 20;

interface SearchConfig {
	/** Can only search, because it is public. */
	apiKey: string;
	collection: string;
	url: string;
}

/** Runs in the browser, so that it also works for static websites. */
// oxlint-disable-next-line typescript/explicit-module-boundary-types
export function searchRecords(params: RecordSearchParams, config: SearchConfig) {
	const { facets, from, page, q, to } = params;
	const { apiKey, collection, url } = config;

	const client = createTypesenseSearchClient({ apiKey, url, attemptTimeout: 3000 });

	return client.collection(recordsCollection, { name: collection }).facetedSearch({
		/** Shows all records without a search term. */
		q: q === "" ? "*" : q,
		queryBy: ["title", "description"],
		highlightFields: ["title", "description"],
		/** With `mode: "and"`, records must have all selected values. */
		facets: {
			kind: { mode: "or", selected: facets.kind },
			places: { mode: "or", selected: facets.places },
		},
		/** Records which could be from these years, also when only a part of their range is. */
		filterBy(f) {
			return f.and(
				from != null && f.range("notAfter", { gte: from }),
				to != null && f.range("notBefore", { lte: to }),
			);
		},
		maxFacetValues: 50,
		page,
		perPage,
	});
}
