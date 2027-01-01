import { defineCollection, type DocumentInputOf } from "@acdh-oeaw/typesense-lib";
import * as v from "valibot";

const year = v.pipe(v.number(), v.integer());

/** Replace the fields with those of the records of the website. */
export const recordsCollection = defineCollection({
	/** Replaced with `PUBLIC_TYPESENSE_COLLECTION`, because websites share a typesense server. */
	name: "records",
	documentSchema: v.object({
		id: v.string(),
		title: v.string(),
		description: v.string(),
		kind: v.string(),
		places: v.array(v.string()),
		/** The same year as `notAfter` for exact dates. */
		notBefore: year,
		notAfter: year,
	}),
	fields: {
		title: {},
		description: {},
		kind: { facet: true },
		places: { facet: true },
		notBefore: {},
		notAfter: {},
	},
});

export type RecordDocument = DocumentInputOf<typeof recordsCollection>;
