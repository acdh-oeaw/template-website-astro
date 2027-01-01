/* oxlint-disable no-restricted-properties */

import {
	createTypesenseIndexClient,
	indexDocuments,
	isTypesenseHealthy,
} from "@acdh-oeaw/typesense-lib";
import { expect } from "@playwright/test";

import { type RecordDocument, recordsCollection } from "@/lib/search/collection";

/** More than fit on one page of results. */
export const mapCount = 25;

const records: Array<RecordDocument> = [
	{
		id: "letter",
		title: "Letter from Vienna",
		description: "Written in <b>haste</b>.",
		kind: "Letter",
		places: ["Linz", "Vienna"],
		notBefore: 1848,
		notAfter: 1850,
	},
	...Array.from({ length: mapCount }, (_, index) => {
		return {
			id: `map-${String(index + 1)}`,
			title: `Map ${String(index + 1)}`,
			description: "Drawn by hand.",
			kind: "Map",
			places: ["Graz"],
			notBefore: 1700,
			notAfter: 1750,
		};
	}),
];

/** Playwright runs this once before the tests. */
export default async function indexRecords(): Promise<void> {
	const url = process.env.PUBLIC_TYPESENSE_URL!;

	await expect
		.poll(
			() => {
				return isTypesenseHealthy({ url });
			},
			{
				message: `Typesense is not running on ${url}. Start it with \`pnpm run dev:services:search:up\`.`,
				timeout: 30_000,
			},
		)
		.toBe(true);

	await indexDocuments(recordsCollection, records, {
		client: createTypesenseIndexClient({ apiKey: process.env.TYPESENSE_INDEX_API_KEY!, url }),
		name: process.env.PUBLIC_TYPESENSE_COLLECTION!,
	});
}
