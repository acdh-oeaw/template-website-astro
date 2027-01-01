import { createI18n } from "~/e2e/lib/fixtures/i18n";
import { expect, listen, phrase, test } from "~/e2e/lib/screen-reader";

test.describe("mobile navigation menu", () => {
	test.use({ viewport: { width: 600, height: 800 } });

	test.beforeEach(async ({ page, nvda }) => {
		await page.goto("/en/");
		await nvda.navigateToWebContent();
	});

	test("should announce if the menu is open", async ({ page, nvda }) => {
		const { t } = await createI18n(page, "en-GB");
		const label = t("DefaultHeader.navigation.menu.label");

		const closed = await listen(nvda, async () => {
			await nvda.perform(nvda.keyboardCommands.moveToNextButton);
		});
		expect(closed).toMatch(phrase(label, "button", "collapsed"));

		const opened = await listen(nvda, async () => {
			await nvda.act();
			await expect(page.getByRole("navigation", { name: label })).toBeVisible();
		});
		expect(opened).toMatch(/expanded/i);
	});
});
