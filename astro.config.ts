import * as path from "node:path";

import { createUrl } from "@acdh-oeaw/lib";
import mdx from "@astrojs/mdx";
import node from "@astrojs/node";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import icon from "astro-icon";
import { defineConfig, fontProviders } from "astro/config";
import { loadEnv } from "vite";

import { checkFonts } from "./src/lib/fonts/check-fonts";
import { defaultLocale } from "./src/lib/i18n/locales";
import { localeToPrefix } from "./src/lib/i18n/routing";
import { prefixHref } from "./src/lib/navigation/prefix-href";

/* oxlint-disable no-restricted-properties */
const env = loadEnv(process.env.NODE_ENV ?? "development", process.cwd(), "");

/**
 * Private variables are read from `process.env`, which astro does not populate from `.env` files.
 * Public variables must not be added, because they would take precedence over changed `.env` files
 * when the dev server restarts.
 */
for (const [key, value] of Object.entries(env)) {
	if (!key.startsWith("PUBLIC_")) {
		process.env[key] = value;
	}
}
/* oxlint-enable no-restricted-properties */

const adminUrl = String(
	createUrl({
		baseUrl: env.PUBLIC_APP_BASE_URL!,
		pathname: prefixHref("/admin/", { basePath: env.PUBLIC_APP_BASE_PATH }),
	}),
);

/**
 * Supported browsers. Baseline widely available on 2026-12-08, and firefox 128 for tailwind v4.
 *
 * @see {@link https://vite.dev/config/build-options#build-target}
 * @see {@link https://web.dev/baseline}
 * @see {@link https://tailwindcss.com/docs/compatibility}
 */
const browserTargets = {
	chrome: "125",
	edge: "125",
	firefox: "128",
	safari: "17.5",
	ios: "17.5",
};

const buildTarget = Object.entries(browserTargets).map(([browser, version]) => {
	return `${browser}${version}`;
});

/** Lightning css encodes versions as `(major << 16) | (minor << 8) | patch`. */
const lightningcssTargets = Object.fromEntries(
	Object.entries(browserTargets).map(([browser, version]) => {
		const [major = 0, minor = 0, patch = 0] = version.split(".").map(Number);
		return [browser === "ios" ? "ios_saf" : browser, (major << 16) | (minor << 8) | patch];
	}),
);

export default defineConfig({
	adapter: node({
		mode: "standalone",
	}),
	base: env.PUBLIC_APP_BASE_PATH,
	fonts: [
		{
			provider: fontProviders.google(),
			name: "Inter",
			cssVariable: "--_font-body",
			weights: ["100 900"],
		},
	],
	integrations: [
		checkFonts(),
		icon({
			iconDir: "./src/assets/icons",
			/** @see https://www.astroicon.dev/reference/configuration/#include */
			include: {
				/** `x` is only used by features which can be added. */
				lucide: ["chevron-down", "globe", "mail", "menu", "monitor", "moon", "rss", "sun", "x"],
				"simple-icons": [
					"bluesky",
					"facebook",
					"flickr",
					"github",
					"instagram",
					"linkedin",
					"mastodon",
					"orcid",
					"youtube",
				],
			},
			svgoOptions: {
				multipass: true,
				plugins: [{ name: "preset-default", params: { overrides: { removeViewBox: false } } }],
			},
		}),
		/**
		 * Even though we are using our own mdx processing pipeline, the astro mdx integration is
		 * required. Not entirely sure why, but probably because it disables the built-in astro-jsx
		 * plugin.
		 */
		mdx(),
		react({
			include: ["**/keystatic/**"],
		}),
		sitemap({
			filter(page) {
				return page !== adminUrl;
			},
			i18n: {
				locales: localeToPrefix,
				defaultLocale,
			},
		}),
	],
	logger: {
		entrypoint: "./src/lib/log/astro-log-handler.ts",
	},
	prefetch: {
		prefetchAll: true,
	},
	security: {
		/**
		 * Required so the `Host` header is trusted when constructing the request url, which is
		 * needed for the origin check on form submissions.
		 *
		 * @see https://docs.astro.build/en/reference/configuration-reference/#securityalloweddomains
		 */
		allowedDomains: [{ hostname: new URL(env.PUBLIC_APP_BASE_URL!).hostname }],
	},
	server: {
		/** Required by `keystatic`. */
		host: "127.0.0.1",
		port: 3000,
	},
	site: env.PUBLIC_APP_BASE_URL!,
	vite: {
		build: {
			cssMinify: "lightningcss",
			target: buildTarget,
		},
		css: {
			lightningcss: {
				targets: lightningcssTargets,
			},
			transformer: "lightningcss",
		},
		plugins: [
			tailwindcss(),
			{
				name: "public-env",
				/** Runs again when `.env` files change, unlike the rest of this file. */
				config(_config, { mode }) {
					const publicEnv = loadEnv(mode, process.cwd(), "PUBLIC_");

					return { define: { __PUBLIC_ENV__: JSON.stringify(publicEnv) } };
				},
			},
		],
		resolve: {
			alias: {
				"@content": path.resolve(".content/generated"),
			},
		},
		server: {
			watch: {
				ignored: ["content/**"],
			},
		},
	},
});
