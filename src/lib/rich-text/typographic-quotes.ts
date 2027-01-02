import type { RichTextNode } from "@acdh-oeaw/cms/schema";

import type { IntlLanguage } from "../i18n/locales.ts";

const quotes = {
	de: { double: ["„", "“"], single: ["‚", "‘"] },
	en: { double: ["“", "”"], single: ["‘", "’"] },
} as const satisfies Record<
	IntlLanguage,
	Record<"double" | "single", readonly [opening: string, closing: string]>
>;

const apostrophe = "’";

interface State {
	/** Whether a quote at the current position is an opening one. Kept across text nodes, for example before bold text. */
	isStart: boolean;
	/** Whether a single quote was opened, so that the next one closes it, and is not an apostrophe. */
	isSingleOpen: boolean;
}

function replaceQuotes(text: string, language: IntlLanguage, state: State): string {
	const characters = Array.from(text);
	let result = "";

	for (const [index, character] of characters.entries()) {
		if (character === '"') {
			/** The next quote has the same direction, for example in `"'quoted'"`. */
			result += quotes[language].double[state.isStart ? 0 : 1];
		} else if (character === "'") {
			const next = characters[index + 1] ?? "";

			if (state.isStart && !/\d/.test(next)) {
				result += quotes[language].single[0];
				state.isSingleOpen = true;
			} else if (state.isSingleOpen && !/\p{L}/u.test(next)) {
				result += quotes[language].single[1];
				state.isSingleOpen = false;
			} else {
				result += apostrophe;
			}
		} else {
			result += character;
			state.isStart = /[\s([{–—-]/u.test(character);
		}
	}

	return result.replaceAll("...", "…").replaceAll("---", "—").replaceAll("--", "–");
}

/**
 * Replaces straight quotes, dashes and ellipses in the inline content of a paragraph, or heading, except in code.
 *
 * @see {@link https://github.com/acdh-oeaw/cms/issues/135}
 */
export function withTypographicQuotes(
	nodes: ReadonlyArray<RichTextNode>,
	language: IntlLanguage,
): Array<RichTextNode> {
	const state: State = { isStart: true, isSingleOpen: false };

	return nodes.map((node) => {
		if (!("text" in node)) {
			state.isStart = node.type === "hardBreak";

			return node;
		}

		const isCode = node.marks?.some((mark) => {
			return mark.type === "code";
		});

		if (isCode) {
			state.isStart = false;

			return node;
		}

		return { ...node, text: replaceQuotes(node.text, language, state) };
	});
}
