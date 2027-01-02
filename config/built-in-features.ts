/**
 * Features which are part of the template. Projects remove those they don't need with the
 * `template-features` skill, or by hand. Features which are not part of the template, but can be added,
 * are in `features/`.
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
			"Content of pages, the navigation and metadata in `content/`, with an admin ui to edit it in the browser, and an rss feed for each locale, which is empty until the project adds entries. Static websites can keep it, see `docs/static-hosting/readme.md`.",
		paths: [
			"content/",
			"public/assets/images/logo-rss.svg",
			"src/cms/",
			"src/components/content/",
			"src/components/pages/content-page.astro",
			"src/lib/content/get-link-props.ts",
			"src/lib/content/get-navigation.ts",
			"src/lib/content/get-page.ts",
			"src/lib/content/get-singleton.ts",
			"src/lib/rich-text/",
			"src/pages/[locale]/[id]/",
			"src/pages/[locale]/rss.xml.ts",
			"src/pages/preview/",
			"tests/rich-text.test.ts",
		],
		dependencies: [
			"@acdh-oeaw/cms",
			"@astrojs/react",
			"@astrojs/rss",
			"@tiptap/react",
			"@types/react",
			"@types/react-dom",
			"github-slugger",
			"lucide-react",
			"react",
			"react-aria-components",
			"react-dom",
		],
		variables: [
			"CMS_GITHUB_APP_ID",
			"CMS_GITHUB_APP_INSTALLATION_ID",
			"CMS_GITHUB_APP_PRIVATE_KEY",
			"CMS_GITHUB_CLIENT_ID",
			"CMS_GITHUB_CLIENT_SECRET",
			"CMS_GITHUB_REPOSITORY",
			"CMS_MODE",
			"CMS_SESSION_SECRET",
		],
		steps: [
			"Before deleting `content/`, move the navigation and the metadata to typescript files. Return them from `getNavigation`, and from `getMetadata` in `src/lib/i18n/get-metadata.ts`, with the same types as before, but without the `content` parameter. Write the home page in `src/components/pages/index-page.astro` by hand, or with data from elsewhere.",
			"In `astro.config.ts`, remove the `react` and `cms` integrations, the `/admin/` filter of `sitemap`, and `bodySizeLimit`.",
			"In `src/middleware.ts`, remove `contentMiddleware`, and export `appMiddleware` as `onRequest`.",
			"In `src/lib/i18n/get-unprefixed-pathname.ts`, don't remove `/preview` from the pathname.",
			"Remove the `content:check` script from `package.json`, and the `content` job from `.github/workflows/validate.yaml`, also in `needs` of `build-deploy`. Remove `content` from `Dockerfile`, and `.cms/` from `.gitignore` and `.dockerignore`.",
			"Remove the link to the feed from `src/components/document-metadata.astro`, and `rss` from the social media icons in `src/components/social-media-links.astro`, the options in `src/lib/content/options.ts`, the icons in `astro.config.ts`, and `messages/`.",
			"Remove the feed test from `e2e/tests/metadata.test.ts`, and import the metadata from its new place in `e2e/lib/fixtures/i18n.ts`.",
			"Remove the section about editing content in the cms from `readme.md`, and the one about content from `docs/contributing.md`.",
		],
	},
};
