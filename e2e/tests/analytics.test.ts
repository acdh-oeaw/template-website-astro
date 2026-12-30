import type { Page } from "@playwright/test";

import { env } from "@/config/env.config";
import { defaultLocale } from "@/lib/i18n/locales";
import { isRemote } from "~/e2e/lib/environment";
import { expect, test } from "~/e2e/lib/test";

/** Commands stay in `window._paq`, because `e2e/lib/matomo-server.ts` serves an empty matomo script. */
function getCommands(page: Page): Promise<Array<Array<unknown>>> {
	return page.evaluate(() => {
		return (window as { _paq?: Array<Array<unknown>> })._paq ?? [];
	});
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

	test("should track page views and links", async ({ createIndexPage }) => {
		const { indexPage, i18n } = await createIndexPage(defaultLocale);
		const { page } = indexPage;

		const expected = [
			["setCustomVariable", 1, "Locale", "en-GB", "page"],
			["discardHashTag", true],
			["trackPageView"],
			["enableLinkTracking"],
		];

		await indexPage.goto();
		expect(await getCommands(page)).toStrictEqual(expect.arrayContaining(expected));

		await page
			.getByRole("link", { name: i18n.t("DefaultFooter.navigation.items.imprint") })
			.click();
		await expect(page).toHaveURL(/\/en\/imprint/);
		expect(await getCommands(page)).toStrictEqual(expect.arrayContaining(expected));
	});
});
