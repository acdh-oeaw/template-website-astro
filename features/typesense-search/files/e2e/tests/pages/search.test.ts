import type { Page } from "@playwright/test";

import { defaultLocale, locales } from "@/lib/i18n/locales";
import { localeToPrefix } from "@/lib/i18n/routing";
import { isRemote } from "~/e2e/lib/environment";
import { mapCount } from "~/e2e/lib/index-records";
import { expect, test } from "~/e2e/lib/test";

const url = `/${localeToPrefix[defaultLocale]}/search/`;

function getRecords(page: Page) {
	return page.getByRole("main").getByRole("heading", { level: 2 });
}

/** The records are indexed in `e2e/lib/index-records.ts`. */
test.describe("search page", () => {
	test.skip(isRemote, "Deployments have other records.");
	test.use({ viewport: { width: 1440, height: 1024 } });

	test("should have document title", async ({ createI18n, page }) => {
		for (const locale of locales) {
			const i18n = await createI18n(locale);
			await page.goto(`/${localeToPrefix[locale]}/search/`);

			await expect(page).toHaveTitle(
				[i18n.t("SearchPage.meta.title"), i18n.messages.metadata.title].join(" | "),
			);
		}
	});

	test("should show all records, and search them", async ({
		createAccessibilityScanner,
		createIndexPage,
	}) => {
		const { indexPage, i18n } = await createIndexPage(defaultLocale);
		const { page } = indexPage;
		await indexPage.goto();
		await page.getByRole("link", { name: i18n.t("DefaultHeader.navigation.items.search") }).click();

		const status = page.getByRole("status");
		await expect(status).toHaveText(i18n.t("SearchPage.results", { count: String(mapCount + 1) }));

		const input = page.getByRole("searchbox", { name: i18n.t("SearchPage.search-term") });
		await input.fill("vienna");
		await input.press("Enter");

		await expect(page).toHaveURL(/\/search\/\?q=vienna$/);
		await expect(page).toHaveTitle(/^vienna \| /);
		await expect(input).toHaveValue("vienna");
		await expect(getRecords(page)).toHaveText(["Letter from Vienna"]);
		await expect(page.locator("mark")).toHaveText("Vienna");
		/** Html in records is shown as text. */
		await expect(page.getByText("Written in <b>haste</b>.")).toBeVisible();

		const { getViolations } = await createAccessibilityScanner();
		expect(await getViolations()).toStrictEqual([]);
	});

	test("should filter by values, and keep them in the url", async ({ createI18n, page }) => {
		const i18n = await createI18n(defaultLocale);
		await page.goto(url);

		const kinds = page.getByRole("group", { name: i18n.t("SearchPage.facets.kind") });
		const letter = kinds.getByRole("checkbox", { name: "Letter" });
		const map = kinds.getByRole("checkbox", { name: "Map" });
		const apply = page.getByRole("button", { name: i18n.t("SearchPage.apply-filters") });

		await letter.check();
		await apply.click();
		await expect(page).toHaveURL(/\?kind=Letter$/);
		await expect(getRecords(page)).toHaveText(["Letter from Vienna"]);
		await expect(letter).toBeChecked();

		/** Other values are still offered, and add their records. */
		await map.check();
		await apply.click();
		await expect(page).toHaveURL(/kind=Letter/);
		await expect(page).toHaveURL(/kind=Map/);
		await expect(page.getByRole("status")).toHaveText(
			i18n.t("SearchPage.results", { count: String(mapCount + 1) }),
		);

		await page.goBack();
		await expect(getRecords(page)).toHaveText(["Letter from Vienna"]);

		await page.getByRole("link", { name: i18n.t("SearchPage.clear-filters") }).click();
		await expect(letter).not.toBeChecked();
		await expect(page.getByRole("status")).toHaveText(
			i18n.t("SearchPage.results", { count: String(mapCount + 1) }),
		);
	});

	test("should filter by years which overlap", async ({ createI18n, page }) => {
		const i18n = await createI18n(defaultLocale);
		await page.goto(url);

		await page.getByLabel(i18n.t("SearchPage.from"), { exact: true }).fill("1849");
		await page.getByRole("button", { name: i18n.t("SearchPage.apply-filters") }).click();
		await expect(page).toHaveURL(/\?from=1849$/);
		await expect(getRecords(page)).toHaveText(["Letter from Vienna"]);

		await page.goto(`${url}?from=1851`);
		await expect(page.getByRole("status")).toHaveText(i18n.t("SearchPage.no-results"));
	});

	test("should have pages of results", async ({ createI18n, page }) => {
		const i18n = await createI18n(defaultLocale);
		await page.goto(`${url}?kind=Map`);

		const navigation = page.getByRole("navigation", { name: i18n.t("SearchPage.pagination") });
		const previous = navigation.getByRole("link", { name: i18n.t("SearchPage.previous-page") });
		const next = navigation.getByRole("link", { name: i18n.t("SearchPage.next-page") });

		await expect(getRecords(page)).toHaveCount(20);
		await expect(previous).toBeHidden();
		await next.click();
		await expect(page).toHaveURL(/\?kind=Map&page=2$/);
		await expect(getRecords(page)).toHaveCount(mapCount - 20);
		await expect(next).toBeHidden();
		await previous.click();
		await expect(page).toHaveURL(/\?kind=Map$/);
	});

	test("should show when search is not available", async ({ createI18n, page }) => {
		const i18n = await createI18n(defaultLocale);
		await page.route("**/multi_search*", (route) => {
			return route.fulfill({ status: 400, json: { message: "Error" } });
		});
		await page.goto(url);

		await expect(page.getByRole("status")).toHaveText(i18n.t("SearchPage.error"));
	});

	test.describe("on small screens", () => {
		test.use({ viewport: { width: 393, height: 852 } });

		test("should only show filters when they are opened", async ({
			createAccessibilityScanner,
			createI18n,
			page,
		}) => {
			const i18n = await createI18n(defaultLocale);
			await page.goto(url);
			const kinds = page.getByRole("group", { name: i18n.t("SearchPage.facets.kind") });

			await expect(getRecords(page).first()).toBeVisible();
			await expect(kinds).toBeHidden();
			await page.getByText(i18n.t("SearchPage.filters"), { exact: true }).click();
			await expect(kinds).toBeVisible();

			const { getViolations } = await createAccessibilityScanner();
			expect(await getViolations()).toStrictEqual([]);
		});
	});

	test.describe("without javascript", () => {
		test.use({ javaScriptEnabled: false });

		test("should say that search needs it", async ({ createI18n, page }) => {
			const i18n = await createI18n(defaultLocale);
			await page.goto(url);

			await expect(page.getByText(i18n.t("SearchPage.no-javascript"))).toBeVisible();
			await expect(page.getByRole("searchbox")).toBeHidden();
			await expect(page.getByText(i18n.t("SearchPage.filters"), { exact: true })).toBeHidden();
		});
	});
});
