/** Fields with a list of values to filter by. Each needs a label in `SearchPage.facets` of the messages. */
export const facetFields = ["kind", "places"] as const;

export type FacetField = (typeof facetFields)[number];

export interface RecordSearchParams {
	facets: Record<FacetField, Array<string>>;
	from: number | null;
	page: number;
	q: string;
	to: number | null;
}

function parseInteger(value: string | null): number | null {
	return value != null && /^-?\d{1,6}$/.test(value) ? Number(value) : null;
}

/** Ignores invalid values, because anyone can change the url. */
export function parseSearchParams(searchParams: URLSearchParams): RecordSearchParams {
	const facets = Object.fromEntries(
		facetFields.map((field) => {
			return [field, searchParams.getAll(field)];
		}),
	) as RecordSearchParams["facets"];

	return {
		facets,
		from: parseInteger(searchParams.get("from")),
		page: Math.max(parseInteger(searchParams.get("page")) ?? 1, 1),
		q: searchParams.get("q")?.trim() ?? "",
		to: parseInteger(searchParams.get("to")),
	};
}

export function hasFilters({ facets, from, to }: RecordSearchParams): boolean {
	return from != null || to != null || Object.values(facets).flat().length > 0;
}
