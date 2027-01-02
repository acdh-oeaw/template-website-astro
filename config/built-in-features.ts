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
			"scripts/prune-assets.ts",
			"src/cms/",
			"src/components/content/",
			"src/components/pages/content-page.astro",
			"src/lib/content/get-link-props.ts",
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
			"Before deleting `content/`, move the navigation to `src/lib/content/get-navigation.ts`, and the metadata to `src/lib/i18n/get-metadata.ts`, so that `getNavigation` and `getMetadata` return the same as before, but without the `content` parameter, also where they are called. Remove links to pages which are deleted, and the one to the feed. The e2e tests need at least one link, which is not the one to the imprint, and one menu with a link to another page, in the navigation.",
			"Write the home page in `src/components/pages/index-page.astro` by hand, or with data from elsewhere.",
			"In `astro.config.ts`, remove the `react` and `cms` integrations, the `/admin/` filter of `sitemap`, `bodySizeLimit`, and the constants which are only used by these.",
			"In `src/middleware.ts`, remove `contentMiddleware`, and export `appMiddleware` as `onRequest`.",
			"In `src/lib/i18n/get-unprefixed-pathname.ts`, don't remove `/preview` from the pathname.",
			"Remove the `content:check` script from `package.json`, and the `content` job from `.github/workflows/validate.yaml`, also in `needs` of `build-deploy`. Remove `content`, and `scripts/prune-assets.ts`, from `Dockerfile`, and `content` from `.oxfmtrc.json` and `.oxlintrc.json`, and `content` and `.cms/` from `.gitignore` and `.dockerignore`. After uninstalling the dependencies, remove `@acdh-oeaw/cms` from `pnpm-workspace.yaml`, if it is there, and `jsx` from `tsconfig.json`.",
			"Remove the link to the feed from `src/components/document-metadata.astro`, and `rss` from the social media links in `src/components/social-media-links.astro`, `src/lib/content/options.ts`, `astro.config.ts`, `messages/`, and `e2e/tests/metadata.test.ts`, along with the test of the feed.",
			"Remove `figureAlignments` from `src/lib/content/options.ts`, `RichText` from `messages/`, and the styles for `.astro-code` from `src/styles/index.css`.",
			"Import the metadata from its new place in `e2e/lib/fixtures/i18n.ts`.",
			"Remove the cms from `readme.md`, `docs/contributing.md`, `docs/optional-features.md`, and `docs/static-hosting/readme.md`.",
		],
	},
};
