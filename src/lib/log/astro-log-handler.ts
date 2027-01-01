import type { AstroLoggerDestination } from "astro";
import createNodeLogHandler from "astro/logger/node";

import { formatRecord } from "./format-record.ts";

/**
 * Formats messages from astro like our own. Astro also loads this file for the output of `astro dev`
 * and `astro build`, which should stay readable. Only the server bundle has `import.meta.env`.
 */
export default function createLogHandler(): AstroLoggerDestination {
	const env = import.meta.env as ImportMetaEnv | undefined;

	if (env?.PROD !== true) {
		return createNodeLogHandler({});
	}

	return {
		write({ label, level, message }) {
			if (level === "error" || level === "info" || level === "warn") {
				console.log(formatRecord({ fields: { label: label ?? undefined }, level, message }));
			}
		},
	};
}
