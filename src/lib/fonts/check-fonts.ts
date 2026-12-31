import { existsSync, readdirSync } from "node:fs";

import type { AstroIntegration } from "astro";

/**
 * Fails the build when it has no font files. When astro cannot load the data of a font, it only logs
 * a warning, and the website would use the fallback font.
 */
export function checkFonts(): AstroIntegration {
	let fontsDirectory: string | null = null;

	return {
		name: "check-fonts",
		hooks: {
			"astro:config:done"({ config }) {
				if (config.fonts != null && config.fonts.length > 0) {
					fontsDirectory = `./${config.build.assets}/fonts/`;
				}
			},
			"astro:build:done"({ dir }) {
				if (fontsDirectory == null) {
					return;
				}

				const url = new URL(fontsDirectory, dir);

				if (!existsSync(url) || readdirSync(url).length === 0) {
					throw new Error("The build has no font files, see the warnings above. Try again.");
				}
			},
		},
	};
}
