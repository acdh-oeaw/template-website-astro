import { type NVDAPlaywright, nvdaTest } from "@guidepup/playwright";

/** Attaches everything that NVDA said to the report. */
export const test = nvdaTest.extend<{ attachSpokenPhrases: undefined }>({
	attachSpokenPhrases: [
		async ({ nvda }, use, testInfo) => {
			await use(undefined);
			await testInfo.attach("spoken-phrases.txt", {
				body: (await nvda.spokenPhraseLog()).join("\n"),
				contentType: "text/plain",
			});
		},
		{ auto: true },
	],
});

export { expect } from "@playwright/test";

/**
 * Matches a single announcement with all parts. Their order, and the punctuation between them,
 * differ between commands and versions.
 */
export function phrase(...parts: Array<string>): RegExp {
	const lookaheads = parts.map((part) => {
		return `(?=.*${part.replaceAll(/[$()*+.?[\\\]^{|}]/g, String.raw`\$&`)})`;
	});

	return new RegExp(lookaheads.join(""), "i");
}

/** Returns what NVDA says while the action runs. */
export async function listen(nvda: NVDAPlaywright, action: () => Promise<void>): Promise<string> {
	const start = (await nvda.spokenPhraseLog()).length;
	await action();

	return (await nvda.spokenPhraseLog()).slice(start).join("\n");
}
