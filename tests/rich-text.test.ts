import assert from "node:assert/strict";
import { test } from "node:test";

import type { RichTextDocument, RichTextNode } from "@acdh-oeaw/cms/schema";

import { getText } from "../src/lib/rich-text/get-text.ts";
import { prefixLinks } from "../src/lib/rich-text/prefix-links.ts";
import { transformRichText } from "../src/lib/rich-text/transform-rich-text.ts";
import { withTypographicQuotes } from "../src/lib/rich-text/typographic-quotes.ts";

function text(value: string, ...marks: Array<string>): RichTextNode {
	return {
		type: "text",
		text: value,
		marks: marks.map((type) => {
			return { type };
		}),
	};
}

function heading(level: number, value: string) {
	return { type: "heading", attrs: { level }, content: [text(value)] };
}

function transform(content: RichTextDocument["content"]) {
	return transformRichText({ type: "doc", content }, "en");
}

void test("replaces straight quotes", () => {
	const input = `"It's 'quoted'" -- (see "this")...`;

	assert.equal(
		getText(withTypographicQuotes([text(input)], "en")),
		"“It’s ‘quoted’” – (see “this”)…",
	);
	assert.equal(
		getText(withTypographicQuotes([text(input)], "de")),
		"„It’s ‚quoted‘“ – (see „this“)…",
	);
});

void test("replaces quotes across marks, but not in code", () => {
	const nodes = [text('"'), text("bold", "bold"), text('" '), text('"code"', "code")];

	assert.equal(getText(withTypographicQuotes(nodes, "en")), '“bold” "code"');
});

void test("adds unique ids to headings, and nests the table of contents", () => {
	const { tableOfContents, value } = transform([
		heading(2, "First"),
		heading(3, "Same"),
		heading(3, "Same"),
		heading(2, "Second"),
	]);

	assert.deepEqual(tableOfContents, [
		{
			id: "first",
			level: 2,
			value: "First",
			children: [
				{ id: "same", level: 3, value: "Same", children: [] },
				{ id: "same-1", level: 3, value: "Same", children: [] },
			],
		},
		{ id: "second", level: 2, value: "Second", children: [] },
	]);
	assert.equal(value.content[0]?.type, "headingWithId");
	assert.equal(value.content[0].attrs?.id, "first");
});

void test("prefixes links, also in custom blocks", () => {
	function paragraph(href: string) {
		const marks = [{ type: "link", attrs: { href } }];

		return { type: "paragraph", content: [{ type: "text", text: "Link", marks }] };
	}

	function createDocument(...hrefs: [string, string]) {
		return {
			type: "doc",
			content: [
				paragraph(hrefs[0]),
				{ type: "figure", attrs: { caption: { type: "doc", content: [paragraph(hrefs[1])] } } },
			],
		};
	}

	assert.deepEqual(
		prefixLinks(createDocument("/imprint", "entry:pages/about"), (href) => {
			return href.startsWith("/") ? `/en${href}` : href;
		}),
		createDocument("/en/imprint", "entry:pages/about"),
	);
});
