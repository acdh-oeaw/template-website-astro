import {
	block,
	collection,
	createMediaCollection,
	defineConfig,
	fields,
	hasRichTextContent,
	optional,
	singleton,
} from "@acdh-oeaw/cms/schema";
import * as v from "valibot";

import { figureAlignments, socialMediaKinds } from "../lib/content/options.ts";
import type { IntlLocale } from "../lib/i18n/locales.ts";
import { localeToPrefix } from "../lib/i18n/routing.ts";

/**
 * Also loaded in the browser, by the admin ui, and by `acdh-cms check-content`, which does not know about path aliases.
 * So this module must not import server-only code, and only use relative imports.
 */

declare module "@acdh-oeaw/cms/schema" {
	interface Register {
		locale: IntlLocale;
	}
}

/**
 * With `v.minLength(1)`, the type of blocks is not inferred.
 *
 * @see {@link https://github.com/acdh-oeaw/cms/issues/138}
 */
// oxlint-disable-next-line typescript/no-explicit-any
const hasBlocks = v.minLength<Array<any>, 1>(1);

const urlFragment = optional(
	fields.text({
		label: "URL fragment",
		description: "To link to a heading, for example `#first-heading`.",
		validation: [v.regex(/^#.+/, "Must include the leading '#' character.")],
	}),
);

const label = fields.text({ label: "Label", validation: [v.minLength(1)] });

const pageLink = block({
	label: "Link to a page",
	fields: {
		label,
		page: fields.reference({ label: "Page", collection: "pages" }),
		hash: urlFragment,
	},
});

const urlLink = block({
	label: "Link to a URL",
	fields: {
		label,
		href: fields.url({
			label: "URL",
			description:
				"A full URL, a path on this website without language, like `/imprint`, or `#first-heading`.",
			allowRelative: true,
		}),
	},
});

const downloadLink = block({
	label: "Download",
	fields: { label, file: fields.reference({ label: "File", collection: "media" }) },
});

const separator = block({ label: "Separator", fields: {} });

const menu = block({
	label: "Menu",
	fields: {
		label,
		items: fields.blocks({
			label: "Items",
			blocks: { page: pageLink, url: urlLink, separator },
			validation: [hasBlocks],
		}),
	},
});

const caption = fields.richText({ label: "Caption", marks: ["bold", "italic", "link"] });

const embed = block({
	label: "Embed",
	fields: { src: fields.url({ label: "URL" }), caption },
});

const figure = block({
	label: "Figure",
	fields: {
		image: fields.image({ label: "Image" }),
		alignment: fields.select({
			label: "Alignment",
			options: figureAlignments,
			defaultValue: "stretch",
		}),
		caption,
	},
});

/** Exported to number footnotes, see `src/components/content/rich-text.astro`. */
export const footnote = block({
	label: "Footnote",
	fields: {
		text: fields.richText({
			label: "Text",
			marks: ["bold", "italic", "link"],
			validation: [v.check(hasRichTextContent, "Must not be empty.")],
		}),
	},
});

function createSocialMediaLinks(label: string) {
	return fields.array(
		fields.object({
			label: "Link",
			fields: {
				kind: fields.select({ label: "Kind", options: socialMediaKinds, defaultValue: "website" }),
				href: fields.url({ label: "URL", allowRelative: true }),
			},
		}),
		{ label },
	);
}

/** Routes of the app, which take precedence over pages with the same id. */
const reservedPageIds = new Set(["imprint", "search", "contact"]);

export const config = defineConfig({
	/** The first one is what new entries start with. */
	locales: { "en-GB": { label: "English" }, "de-AT": { label: "Deutsch" } },
	/** Pages are prerendered, and cannot show drafts, so there is another version of them in `src/pages/preview/`. */
	previewPath: "/preview",
	/** Uploads are committed right away. The next published change deploys them. */
	commitMessage({ action, label }) {
		const message = `content: ${action} ${label}`;

		return action === "upload" ? `${message} [skip ci]` : message;
	},
	collections: {
		media: createMediaCollection({ translated: true }),
		pages: collection({
			label: "Pages",
			path: "content/pages",
			slug: { from: "title" },
			id: {
				validation: [
					v.check((id) => {
						return !reservedPageIds.has(id);
					}, "This id is used by another page of the website."),
				],
			},
			contentField: "content",
			fields: {
				image: optional(fields.image({ label: "Image" })),
			},
			translatedFields: {
				title: fields.text({ label: "Title", validation: [v.minLength(1)] }),
				lead: fields.textarea({ label: "Lead", validation: [v.minLength(1)] }),
				content: fields.richText({
					label: "Content",
					marks: ["bold", "italic", "strike", "code", "subscript", "superscript", "link"],
					nodes: [
						"heading",
						"bulletList",
						"orderedList",
						"blockquote",
						"codeBlock",
						"horizontalRule",
						"table",
					],
					blocks: { embed, figure },
					inlineBlocks: { footnote },
					linkCollections: ["pages", "media"],
				}),
			},
			preview({ id, locale }) {
				return `/${localeToPrefix[locale]}/${id}/`;
			},
		}),
	},
	singletons: {
		"index-page": singleton({
			label: "Home page",
			path: "content/index-page",
			contentField: "content",
			fields: {
				image: fields.image({ label: "Image" }),
			},
			translatedFields: {
				title: fields.text({ label: "Title", validation: [v.minLength(1)] }),
				subtitle: fields.textarea({ label: "Subtitle", validation: [v.minLength(1)] }),
				lead: fields.textarea({ label: "Lead", validation: [v.minLength(1)] }),
				links: fields.blocks({
					label: "Links",
					blocks: { page: pageLink, url: urlLink, download: downloadLink },
				}),
				content: fields.richText({
					label: "Content",
					marks: ["bold", "italic", "strike", "code", "link"],
					nodes: ["heading", "bulletList", "orderedList", "blockquote", "horizontalRule"],
					linkCollections: ["pages", "media"],
				}),
			},
			preview({ locale }) {
				return `/${localeToPrefix[locale]}/`;
			},
		}),
		navigation: singleton({
			label: "Navigation",
			path: "content/navigation",
			fields: {},
			translatedFields: {
				links: fields.blocks({
					label: "Links",
					blocks: { page: pageLink, url: urlLink, separator, menu },
					validation: [hasBlocks],
				}),
			},
		}),
		metadata: singleton({
			label: "Metadata",
			path: "content/metadata",
			fields: {},
			translatedFields: {
				title: fields.text({ label: "Title", validation: [v.minLength(1)] }),
				description: fields.text({ label: "Description", validation: [v.minLength(1)] }),
				creator: fields.text({ label: "Creator", validation: [v.minLength(1)] }),
				manifest: fields.object({
					label: "Webmanifest",
					fields: {
						name: fields.text({ label: "Name", validation: [v.minLength(1)] }),
						"short-name": fields.text({ label: "Short name", validation: [v.minLength(1)] }),
						description: fields.text({ label: "Description", validation: [v.minLength(1)] }),
					},
				}),
				social: fields.object({
					label: "Social media",
					description:
						"Profiles of the project itself, and of its publisher, whose name is set in the creator field.",
					fields: {
						project: createSocialMediaLinks("Project"),
						publisher: createSocialMediaLinks("Publisher"),
					},
				}),
			},
		}),
	},
});
