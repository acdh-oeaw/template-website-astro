/**
 * Optional features of the template. Projects remove features they don't need with the
 * `remove-feature` skill, or by hand.
 */
export interface Feature {
	description: string;
	/** Files and folders which only this feature uses. */
	paths: ReadonlyArray<string>;
	/** Packages in `package.json` which only this feature uses. */
	dependencies: ReadonlyArray<string>;
	/** Environment variables which only this feature uses. */
	variables: ReadonlyArray<string>;
	/** Changes which `pnpm run types:check` does not find after deleting `paths`. */
	steps: ReadonlyArray<string>;
}

export const features: Record<string, Feature> = {
	analytics: {
		description: "Page views, outlinks and downloads tracked with matomo, without cookies.",
		paths: ["e2e/lib/matomo-server.ts", "e2e/tests/analytics.test.ts", "src/lib/analytics/"],
		dependencies: [],
		variables: ["PUBLIC_APP_MATOMO_BASE_URL", "PUBLIC_APP_MATOMO_ID"],
		steps: [
			"Remove the matomo server from `webServer` in `e2e/playwright.config.ts`, and its port and variables from `e2e/lib/environment.ts`.",
			"Remove the `beforeEachTest` fixture, which blocks requests to matomo, from `e2e/lib/test.ts`.",
		],
	},
	cms: {
		description:
			"Keystatic admin ui to edit content in the browser. Without it, content is edited as files in `content/`.",
		paths: [
			"src/lib/content/keystatic/components/",
			"src/lib/content/keystatic/is-keystatic-enabled.ts",
			"src/lib/content/keystatic/logo.tsx",
			"src/lib/content/keystatic/page.ts",
			"src/lib/content/keystatic/utils/create-preview-url.ts",
			"src/pages/admin.astro",
			"src/pages/api/keystatic/",
			"src/pages/keystatic/",
			"src/styles/cms.css",
			"src/types/jsx.d.ts",
			"src/types/lucide-react.d.ts",
		],
		dependencies: [
			"@astrojs/react",
			"@keystatic/astro",
			"@types/react",
			"@types/react-dom",
			"lucide-react",
			"react",
			"react-dom",
		],
		variables: [
			"KEYSTATIC_GITHUB_CLIENT_ID",
			"KEYSTATIC_GITHUB_CLIENT_SECRET",
			"KEYSTATIC_SECRET",
			"PUBLIC_KEYSTATIC_GITHUB_APP_SLUG",
			"PUBLIC_KEYSTATIC_GITHUB_REPO_NAME",
			"PUBLIC_KEYSTATIC_GITHUB_REPO_OWNER",
			"PUBLIC_KEYSTATIC_MODE",
		],
		steps: [
			"Keep the other files in `src/lib/content/keystatic/`, `@acdh-oeaw/keystatic-lib` and `@keystatic/core`: content is still read and validated with the keystatic schema.",
			'In `src/lib/content/keystatic/config.ts`, set `storage` to `{ kind: "local" }`, and remove `ui`. Remove `previewUrl` from collections and singletons, and the `components` of their `mdx` fields which are imported from `keystatic/components`.',
			"In `astro.config.ts`, remove the `react` integration, the `exclude` option of `svelte`, the `/admin/` filter of `sitemap`, and `server.host`.",
			"Remove the override for `keystatic` files from `.oxlintrc.json`, `jsx` from `tsconfig.json`, and `lucide-react` from `.vscode/settings.json`.",
			"Remove the secret mounts from the build command in `Dockerfile`, and `secrets` from the build step in `.github/workflows/build-deploy.yaml`.",
			"Remove the section about editing content in the cms from `readme.md`.",
		],
	},
	contact: {
		description: "Contact form which sends emails via smtp, with mailpit in local development.",
		paths: [
			"docker-compose.yaml",
			"e2e/lib/fixtures/contact-page.ts",
			"e2e/lib/fixtures/email-service.ts",
			"e2e/tests/pages/contact.test.ts",
			"src/config/email.config.ts",
			"src/lib/email/",
			"src/pages/[locale]/contact.astro",
		],
		dependencies: ["@types/nodemailer", "nodemailer"],
		variables: [
			"EMAIL_ADDRESS",
			"EMAIL_SERVICE_API_BASE_URL",
			"EMAIL_SMTP_PASSWORD",
			"EMAIL_SMTP_PORT",
			"EMAIL_SMTP_SERVER",
			"EMAIL_SMTP_USERNAME",
		],
		steps: [
			"Remove the contact link from `links` in `src/components/default-footer.astro`, and links to `/contact` from `content/*/navigation/` and `content/*/index-page/`. Links are not type-checked.",
			"Remove `ContactPage` and the contact link of the footer from `messages/`.",
			"Remove the `dev:services:email:*` scripts from `package.json`.",
			"Remove the `email` service and `depends_on` from `e2e/docker/compose.yaml`. `docker-compose.yaml` only has the email service: keep it when the project added others.",
			"Keep the `email` social media link, which is not part of the form.",
		],
	},
	"rss-feed": {
		description:
			"RSS feed for each locale. Generates an empty feed until the project adds entries.",
		paths: ["public/assets/images/logo-rss.svg", "src/pages/[locale]/rss.xml.ts"],
		dependencies: ["@astrojs/rss"],
		variables: [],
		steps: [
			"Remove the link to the feed from `src/components/document-metadata.astro`.",
			"Remove `rss` from the social media icons in `src/components/default-footer.astro`, the options in `src/lib/content/options.ts`, the icons in `astro.config.ts`, `messages/`, and `content/*/metadata/`.",
			"Remove the feed test from `e2e/tests/metadata.test.ts`.",
		],
	},
	"site-search": {
		description: "Full-text search of prerendered pages with pagefind, in a dialog in the header.",
		paths: ["src/components/search-dialog.svelte", "src/components/search.astro"],
		dependencies: ["@pagefind/default-ui", "pagefind"],
		variables: [],
		steps: [
			"Remove the `generate:search-index` script from `package.json`, and from the `build` script.",
			"Remove `SearchDialog` from `messages/`.",
			"Remove `data-pagefind-*` attributes from `src/`.",
			"Remove icons which only the search dialog uses from `astro.config.ts`.",
		],
	},
};
