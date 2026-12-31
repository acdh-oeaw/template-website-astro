import { addTrailingSlash, createUrl } from "@acdh-oeaw/lib";

import { env } from "@/config/env.config";
import type { SocialMediaLink } from "@/lib/content/options";
import { defaultLocale, type IntlLocale, locales } from "@/lib/i18n/locales";
import { localeToPrefix } from "@/lib/i18n/routing";
import { serializeJsonLd } from "@/lib/utils/serialize-json-ld";
import { isRemote } from "~/e2e/lib/environment";
import { expect, test } from "~/e2e/lib/test";
// import { getPathname } from "@/lib/i18n/navigation";

/** @see {@link https://github.com/microsoft/playwright/issues/35162} */
function getPathname({ href, locale }: { href: { pathname: string }; locale: IntlLocale }): string {
	return localeToPrefix[locale] + href.pathname;
}

/** Feeds and email addresses are not profiles. */
function getProfiles(links: Array<SocialMediaLink>): Array<string> {
	return links
		.filter(({ kind }) => {
			return !["email", "rss"].includes(kind);
		})
		.map(({ href }) => {
			return href;
		});
}

const expectedRobots = env.PUBLIC_APP_BOTS === "enabled" ? [] : ["noindex, nofollow"];

test.describe("metadata", () => {
	test("should set a canonical url", async ({ createIndexPage }) => {
		for (const locale of locales) {
			const { indexPage } = await createIndexPage(locale);
			await indexPage.goto();

			const canonicalUrl = indexPage.page.locator('link[rel="canonical"]');
			await expect(canonicalUrl).toHaveAttribute(
				"href",
				String(
					createUrl({
						baseUrl: env.PUBLIC_APP_BASE_URL,
						pathname: addTrailingSlash(getPathname({ href: { pathname: "/" }, locale })),
					}),
				),
			);
		}
	});

	test("should set document title on not-found page", async ({ createI18n, page }) => {
		const en = await createI18n(defaultLocale);
		await page.goto("/unknown/");
		await expect(page).toHaveTitle(
			[en.t("NotFoundPage.meta.title"), en.messages.metadata.title].join(" | "),
		);

		const de = await createI18n("de-AT");
		await page.goto("/de/unknown/");
		await expect(page).toHaveTitle(
			[de.t("NotFoundPage.meta.title"), de.messages.metadata.title].join(" | "),
		);
	});

	test("should disallow indexing of not-found page", async ({ page }) => {
		for (const pathname of ["/unknown/", "/de/unknown/"]) {
			await page.goto(pathname);

			const ogTitle = page.locator('meta[name="robots"]');
			await expect(ogTitle).toHaveAttribute("content", "noindex");
		}
	});

	test("should only allow indexing when enabled", async ({ createIndexPage }) => {
		for (const locale of locales) {
			const { indexPage } = await createIndexPage(locale);
			await indexPage.goto();

			const robots = await indexPage.page.locator('meta[name="robots"]').evaluateAll((elements) => {
				return elements.map((element) => {
					return element.getAttribute("content");
				});
			});

			expect(robots).toStrictEqual(expectedRobots);
		}
	});

	test("should set google site verification", async ({ createIndexPage }) => {
		test.skip(isRemote, "Deployments have their own value, or none.");

		const { indexPage } = await createIndexPage(defaultLocale);
		await indexPage.goto();

		await expect(indexPage.page.locator('meta[name="google-site-verification"]')).toHaveAttribute(
			"content",
			"e2e-google-site-verification",
		);
	});

	test("should set page metadata", async ({ createIndexPage }) => {
		for (const locale of locales) {
			const { indexPage, i18n } = await createIndexPage(locale);
			await indexPage.goto();
			const { page } = indexPage;

			const metadata = i18n.messages.metadata;

			const title = metadata.title;
			const description = metadata.description;
			const pageTitle = i18n.t("IndexPage.meta.title");
			const documentTitle = [pageTitle, title].join(" | ");

			expect(title).toBeTruthy();
			expect(description).toBeTruthy();

			const ogType = page.locator('meta[property="og:type"]');
			await expect(ogType).toHaveAttribute("content", "website");

			await expect(page).toHaveTitle(documentTitle);

			const metaDescription = page.locator('meta[name="description"]');
			await expect(metaDescription).toHaveAttribute("content", description);

			const ogTitle = page.locator('meta[property="og:title"]');
			await expect(ogTitle).toHaveAttribute("content", pageTitle);

			const ogDescription = page.locator('meta[property="og:description"]');
			await expect(ogDescription).toHaveAttribute("content", description);

			const ogUrl = page.locator('meta[property="og:url"]');
			await expect(ogUrl).toHaveAttribute(
				"content",
				String(
					createUrl({
						baseUrl: env.PUBLIC_APP_BASE_URL,
						pathname: addTrailingSlash(getPathname({ href: { pathname: "/" }, locale })),
					}),
				),
			);

			const ogLocale = page.locator('meta[property="og:locale"]');
			await expect(ogLocale).toHaveAttribute("content", locale);
		}
	});

	test("should add json+ld metadata", async ({ createIndexPage }) => {
		for (const locale of locales) {
			const { indexPage, i18n } = await createIndexPage(locale);
			await indexPage.goto();

			const metadata = i18n.messages.metadata;

			const json = await indexPage.page.locator('script[type="application/ld+json"]').textContent();

			/** `toHaveText` does not see the content of script elements. */
			// oxlint-disable-next-line playwright/prefer-web-first-assertions
			expect(json).toBe(
				serializeJsonLd({
					"@context": "https://schema.org",
					"@type": "WebSite",
					name: metadata.title,
					description: metadata.description,
					url: String(
						createUrl({
							baseUrl: env.PUBLIC_APP_BASE_URL,
							pathname: addTrailingSlash(getPathname({ href: { pathname: "/" }, locale })),
						}),
					),
					inLanguage: locale,
					sameAs: getProfiles(metadata.social.project),
					publisher: {
						"@type": "Organization",
						name: metadata.creator,
						sameAs: getProfiles(metadata.social.publisher),
					},
				}),
			);
		}
	});

	test("should serve an open-graph image", async ({ createIndexPage, request }) => {
		for (const locale of locales) {
			const { indexPage } = await createIndexPage(locale);
			await indexPage.goto();

			const url = await indexPage.page.locator('meta[property="og:image"]').getAttribute("content");
			expect(url).toContain(`/opengraph-image.png`);

			const response = await request.get(String(url));
			const status = response.status();
			const contentType = response.headers()["content-type"];

			expect(status).toBe(200);
			expect(contentType).toBe("image/png");
		}
	});

	test("should serve an rss feed", async ({ createI18n, request }) => {
		for (const locale of locales) {
			const { t } = await createI18n(locale);

			const prefix = localeToPrefix[locale];
			const feedResponse = await request.get(`/${prefix}/rss.xml`);
			const feed = await feedResponse.body();

			expect(feed.toString()).toContain(
				[
					'<?xml version="1.0" encoding="UTF-8"?>',
					'<rss version="2.0">',
					"<channel>",
					`<title>${t("metadata.title")}</title>`,
				].join(""),
			);

			for (const url of []) {
				const link = String(
					createUrl({
						baseUrl: env.PUBLIC_APP_BASE_URL,
						pathname: url,
					}),
				);

				expect(feed.toString()).toContain(`<link>${link}</link>`);
			}
		}
	});
});
