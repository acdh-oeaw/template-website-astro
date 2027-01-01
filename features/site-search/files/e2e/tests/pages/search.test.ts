import type { Page } from "@playwright/test";

import { defaultLocale, locales } from "@/lib/i18n/locales";
import { localeToPrefix } from "@/lib/i18n/routing";
import { expect, test } from "~/e2e/lib/test";

const url = `/${localeToPrefix[defaultLocale]}/search/`;

/** Serves results without a build which has enough pages. */
async function mockResults(page: Page, count: number): Promise<void> {
	const results = Array.from({ length: count }, (_, index) => {
		const id = String(index + 1);
		return { url: `/en/${id}/`, meta: { title: `Page ${id}` }, excerpt: "", sub_results: [] };
	});

	await page.route("**/pagefind/pagefind.js", (route) => {
		return route.fulfill({
			contentType: "text/javascript",
			body: `
				const results = ${JSON.stringify(results)};
				export async function options() {}
				export async function search() {
					return { results: results.map((result) => ({ data: async () => result })) };
				}
			`,
		});
	});
}

test.describe("search page", () => {
	test("should have document title", async ({ createI18n, page }) => {
		for (const locale of locales) {
			const i18n = await createI18n(locale);
			await page.goto(`/${localeToPrefix[locale]}/search/`);

			await expect(page).toHaveTitle(
				[i18n.t("SearchPage.meta.title"), i18n.messages.metadata.title].join(" | "),
			);
		}
	});

	test("should search, and keep the search term in the url", async ({
		createAccessibilityScanner,
		createIndexPage,
	}) => {
		const { indexPage, i18n } = await createIndexPage(defaultLocale);
		const { page } = indexPage;
		await page.setViewportSize({ width: 1440, height: 1024 });
		await indexPage.goto();

		await page.getByRole("link", { name: i18n.t("DefaultHeader.navigation.items.search") }).click();
		const input = page.getByRole("searchbox", { name: i18n.t("SearchPage.search-term") });
		await input.fill("imprint");
		await input.press("Enter");

		await expect(page).toHaveURL(/\/search\/\?q=imprint$/);
		await expect(page).toHaveTitle(/^imprint \| /);
		await expect(input).toHaveValue("imprint");
		await expect(page.getByRole("status")).toHaveText(/: [1-9]/);

		const { getViolations } = await createAccessibilityScanner();
		expect(await getViolations()).toStrictEqual([]);

		await page.getByRole("main").getByRole("link", { name: "Imprint" }).first().click();
		await expect(page).toHaveURL(/\/en\/imprint\//);
		await page.goBack();
		await expect(input).toHaveValue("imprint");
		await expect(page.getByRole("status")).toHaveText(/: [1-9]/);
	});

	test("should show when there are no results", async ({ createI18n, page }) => {
		const i18n = await createI18n(defaultLocale);
		await page.goto(`${url}?q=qqqqqqqq`);

		await expect(page.getByRole("status")).toHaveText(i18n.t("SearchPage.no-results"));
	});

	test("should not find error pages", async ({ createI18n, page }) => {
		const i18n = await createI18n(defaultLocale);
		const title = i18n.t("ErrorPage.title");
		await page.goto(`${url}?${String(new URLSearchParams({ q: title }))}`);

		await expect(page.getByRole("status")).not.toBeEmpty();
		await expect(page.getByRole("main").getByRole("link", { name: title })).toHaveCount(0);
	});

	test("should show when search is not available", async ({ createI18n, page }) => {
		const i18n = await createI18n(defaultLocale);
		await page.route("**/pagefind/pagefind.js", (route) => {
			return route.abort();
		});
		await page.goto(`${url}?q=imprint`);

		await expect(page.getByRole("status")).toHaveText(i18n.t("SearchPage.error"));
	});

	test("should have pages of results", async ({ createAccessibilityScanner, createI18n, page }) => {
		const i18n = await createI18n(defaultLocale);
		await mockResults(page, 21);
		await page.goto(`${url}?q=page`);

		const navigation = page.getByRole("navigation", { name: i18n.t("SearchPage.pagination") });
		const previous = navigation.getByRole("link", { name: i18n.t("SearchPage.previous-page") });
		const next = navigation.getByRole("link", { name: i18n.t("SearchPage.next-page") });

		await expect(page.getByRole("link", { name: "Page 10", exact: true })).toBeVisible();
		await expect(previous).toBeHidden();
		await next.click();
		await expect(page.getByRole("link", { name: "Page 11", exact: true })).toBeVisible();

		const { getViolations } = await createAccessibilityScanner();
		expect(await getViolations()).toStrictEqual([]);

		await next.click();
		await expect(page).toHaveURL(/\?q=page&page=3$/);
		await expect(page.getByRole("link", { name: "Page 21", exact: true })).toBeVisible();
		await expect(next).toBeHidden();
		await previous.click();
		await previous.click();
		await expect(page).toHaveURL(/\?q=page$/);
	});

	test.describe("without javascript", () => {
		test.use({ javaScriptEnabled: false });

		test("should say that search needs it", async ({ createI18n, page }) => {
			const i18n = await createI18n(defaultLocale);
			await page.goto(url);

			await expect(page.getByText(i18n.t("SearchPage.no-javascript"))).toBeVisible();
			await expect(page.getByRole("searchbox")).toBeHidden();
		});
	});
});
