import type { RichTextDocument, RichTextNode } from "@acdh-oeaw/cms/schema";
import GitHubSlugger from "github-slugger";

import type { IntlLanguage } from "../i18n/locales.ts";
import { getText } from "./get-text.ts";
import { withTypographicQuotes } from "./typographic-quotes.ts";

export interface TableOfContentsEntry {
	id: string;
	level: number;
	value: string;
	children: TableOfContents;
}

export type TableOfContents = Array<TableOfContentsEntry>;

interface TransformedRichText {
	value: RichTextDocument;
	tableOfContents: TableOfContents;
}

function addToTableOfContents(tableOfContents: TableOfContents, entry: TableOfContentsEntry): void {
	const last = tableOfContents.at(-1);

	if (last != null && last.level < entry.level) {
		addToTableOfContents(last.children, entry);
	} else {
		tableOfContents.push(entry);
	}
}

/**
 * The `RichText` component of the cms renders headings without id, and code without syntax highlighting. But it looks up
 * every node type which it does not know in its `blocks`, so these nodes are replaced with custom ones, `headingWithId` and
 * `highlightedCode`, whose components are in `src/components/content/`.
 *
 * @see {@link https://github.com/acdh-oeaw/cms/issues/133}
 * @see {@link https://github.com/acdh-oeaw/cms/issues/134}
 */
export function transformRichText(
	document: RichTextDocument,
	language: IntlLanguage,
): TransformedRichText {
	const slugger = new GitHubSlugger();
	const tableOfContents: TableOfContents = [];

	function transformNode(node: RichTextNode): RichTextNode {
		if ("text" in node) {
			return node;
		}

		const content = node.content ?? [];

		switch (node.type) {
			case "codeBlock": {
				return {
					type: "highlightedCode",
					attrs: { code: getText(content), language: node.attrs?.language ?? undefined },
				};
			}

			case "heading": {
				const level = Number(node.attrs?.level ?? 2);
				const children = withTypographicQuotes(content.map(transformNode), language);
				const value = getText(children);
				const id = slugger.slug(getText(content));

				if (value.trim() !== "") {
					addToTableOfContents(tableOfContents, { id, level, value, children: [] });
				}

				return { type: "headingWithId", attrs: { content: children, id, level } };
			}

			case "paragraph": {
				return {
					...node,
					content: withTypographicQuotes(content.map(transformNode), language),
				};
			}

			default: {
				return node.content != null ? { ...node, content: content.map(transformNode) } : node;
			}
		}
	}

	const value = {
		...document,
		content: document.content.map(transformNode),
	} as RichTextDocument;

	return { value, tableOfContents };
}
