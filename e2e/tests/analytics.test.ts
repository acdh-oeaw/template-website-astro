import type { Page } from "@playwright/test";

import { env } from "@/config/env.config";
import { defaultLocale } from "@/lib/i18n/locales";
import { isRemote } from "~/e2e/lib/environment";
import { expect, test } from "~/e2e/lib/test";

interface PageView {
	locale: unknown;
	referrer: unknown;
	title: unknown;
	url: unknown;
}

/** Commands stay in `window._paq`, because `e2e/lib/matomo-server.ts` serves an empty matomo script. */
function getCommands(page: Page): Promise<Array<Array<unknown>>> {
	return page.evaluate(() => {
		return (window as { _paq?: Array<Array<unknown>> })._paq ?? [];
	});
}

async function getPageViews(page: Page): Promise<Array<PageView>> {
	const pageViews: Array<PageView> = [];
	let current: PageView = { locale: null, referrer: null, title: null, url: null };

	for (const [name, ...args] of await getCommands(page)) {
		if (name === "setCustomVariable") {
			current.locale = args[2];
		} else if (name === "setReferrerUrl") {
			current.referrer = args[0];
		} else if (name === "setDocumentTitle") {
			current.title = args[0];
		} else if (name === "setCustomUrl") {
			current.url = args[0];
		} else if (name === "trackPageView") {
			pageViews.push(current);
			current = { locale: null, referrer: null, title: null, url: null };
		}
	}

	return pageViews;
}

test.describe("analytics service", () => {
	test.skip(isRemote, "Requires a build which uses `e2e/lib/matomo-server.ts`.");

	test("should configure tracker without cookies", async ({ createIndexPage }) => {
		const { indexPage } = await createIndexPage(defaultLocale);
		const { page } = indexPage;
		await indexPage.goto();

		const commands = await getCommands(page);
		expect(commands).toContainEqual(["disableCookies"]);
		expect(commands).toContainEqual([
			"setTrackerUrl",
			`${env.PUBLIC_APP_MATOMO_BASE_URL!}matomo.php`,
		]);
		expect(commands).toContainEqual(["setSiteId", String(env.PUBLIC_APP_MATOMO_ID)]);
	});

	test("should track links on element which persists client-side navigation", async ({
		createIndexPage,
	}) => {
		const { indexPage } = await createIndexPage(defaultLocale);
		const { page } = indexPage;
		await indexPage.goto();

		const targets = await page.evaluate(() => {
			const commands = (window as { _paq?: Array<Array<unknown>> })._paq ?? [];
			return commands
				.filter(([name]) => {
					return name === "addListener" || name === "enableLinkTracking";
				})
				.map(([name, element]) => {
					return [name, element === document.documentElement];
				});
		});
		expect(targets).toStrictEqual([["addListener", true]]);
	});

	test("should track page views", async ({ baseURL, createIndexPage }) => {
		const { indexPage, i18n } = await createIndexPage(defaultLocale);
		const { page } = indexPage;

		await page.goto(`${indexPage.url}?q=test#main-content`);
		const indexUrl = String(new URL(`${indexPage.url}?q=test`, baseURL));
		const indexTitle = await page.title();

		await expect
			.poll(() => {
				return getPageViews(page);
			})
			.toStrictEqual([{ locale: "en-GB", referrer: null, title: indexTitle, url: indexUrl }]);

		await page
			.getByRole("link", { name: i18n.t("DefaultFooter.navigation.items.imprint") })
			.click();
		await expect(page).toHaveURL(/\/en\/imprint/);
		await expect(page).not.toHaveTitle(indexTitle);
		const imprintUrl = page.url();
		const imprintTitle = await page.title();

		await expect
			.poll(async () => {
				return (await getPageViews(page)).slice(1);
			})
			.toStrictEqual([
				{ locale: "en-GB", referrer: indexUrl, title: imprintTitle, url: imprintUrl },
			]);
	});
});
