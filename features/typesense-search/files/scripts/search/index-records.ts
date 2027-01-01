import { log } from "@acdh-oeaw/lib";
import { createTypesenseIndexClient, indexDocuments } from "@acdh-oeaw/typesense-lib";
import * as v from "valibot";

import { type RecordDocument, recordsCollection } from "@/lib/search/collection";

/** Replace these with the records of the website. */
const records: Array<RecordDocument> = [
	{
		id: "1",
		title: "Letter to a friend",
		description: "Sample record about a journey along the Danube.",
		kind: "Letter",
		places: ["Linz", "Vienna"],
		notBefore: 1848,
		notAfter: 1850,
	},
	{
		id: "2",
		title: "Map of the old town",
		description: "Sample record of a map, drawn by hand.",
		kind: "Map",
		places: ["Graz"],
		notBefore: 1700,
		notAfter: 1750,
	},
	{
		id: "3",
		title: "Letter with a recipe",
		description: "Sample record with a recipe for dumplings.",
		kind: "Letter",
		places: ["Vienna"],
		notBefore: 1912,
		notAfter: 1912,
	},
];

async function index() {
	const env = v.parse(
		v.object({
			PUBLIC_TYPESENSE_COLLECTION: v.pipe(v.string(), v.nonEmpty()),
			PUBLIC_TYPESENSE_URL: v.pipe(v.string(), v.url()),
			TYPESENSE_INDEX_API_KEY: v.pipe(v.string(), v.nonEmpty()),
		}),
		// oxlint-disable-next-line no-restricted-properties
		process.env,
	);

	await indexDocuments(recordsCollection, records, {
		client: createTypesenseIndexClient({
			apiKey: env.TYPESENSE_INDEX_API_KEY,
			url: env.PUBLIC_TYPESENSE_URL,
		}),
		name: env.PUBLIC_TYPESENSE_COLLECTION,
	});

	log.success(`Successfully indexed ${String(records.length)} records.`);
}

index().catch((error: unknown) => {
	log.error("Failed to index records.\n", error);
	process.exitCode = 1;
});
