import { createI18n } from "~/e2e/lib/fixtures/i18n";
import { expect, listen, phrase, test } from "~/e2e/lib/screen-reader";

test.describe("mobile navigation links", () => {
	test.use({ viewport: { width: 600, height: 800 } });

	test.beforeEach(async ({ page, nvda }) => {
		await page.goto("/en/");
		await nvda.navigateToWebContent();
	});

	/** Submenus use `<details>`, whose state some screen readers did not announce. */
	test("should announce if a submenu is open", async ({ page, nvda }) => {
		const { t } = await createI18n(page, "en-GB");
		const navigation = page.getByRole("navigation", {
			name: t("DefaultHeader.navigation.menu.label"),
		});
		const submenu = navigation.locator("details").first();

		await nvda.perform(nvda.keyboardCommands.moveToNextButton);
		await nvda.act();
		await expect(navigation).toBeVisible();
		const label = await submenu.locator("summary").innerText();

		const closed = await listen(nvda, async () => {
			await nvda.navigateNextUntil(phrase(label), { maxNavigationAttempts: 12 });
		});
		expect(closed).toMatch(phrase(label, "collapsed"));

		const opened = await listen(nvda, async () => {
			await nvda.act();
			await expect(submenu).toHaveAttribute("open");
		});
		expect(opened).toMatch(/expanded/i);

		const link = await submenu.getByRole("link").first().innerText();
		const next = await listen(nvda, async () => {
			await nvda.perform(nvda.keyboardCommands.moveToNextLink);
		});
		expect(next).toMatch(phrase(link, "link"));
	});
});
