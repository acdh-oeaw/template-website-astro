import { createI18n } from "~/e2e/lib/fixtures/i18n";
import { expect, listen, phrase, test } from "~/e2e/lib/screen-reader";

test.describe("page", () => {
	test.beforeEach(async ({ page, nvda }) => {
		await page.goto("/en/");
		await nvda.navigateToWebContent();
	});

	test("should announce landmarks", async ({ page, nvda }) => {
		const { t } = await createI18n(page, "en-GB");

		const spoken = await listen(nvda, async () => {
			await nvda.navigateNextLandmarkUntil(phrase(t("DefaultFooter.navigation.label")), {
				maxNavigationAttempts: 12,
			});
		});

		expect(spoken).toMatch(/banner landmark/i);
		expect(spoken).toMatch(phrase(t("DefaultHeader.navigation.label"), "navigation landmark"));
		expect(spoken).toMatch(/main landmark/i);
		expect(spoken).toMatch(/content ?info landmark/i);
	});

	test("should move to the main content with the skip link", async ({ page, nvda }) => {
		const { t } = await createI18n(page, "en-GB");

		/** NVDA starts reading at the first element. */
		expect(await nvda.lastSpokenPhrase()).toMatch(phrase(t("DefaultLayout.skip-link"), "link"));

		const spoken = await listen(nvda, async () => {
			await nvda.act();
			await expect(page.getByRole("main")).toBeFocused();
		});

		expect(spoken).toMatch(/main landmark/i);
	});

	test("should announce the current language", async ({ page, nvda }) => {
		const { t } = await createI18n(page, "en-GB");
		const link = page
			.getByRole("navigation", { name: t("LocaleSwitcher.label") })
			.locator("[aria-current]");
		const label = await link.first().innerText();

		const spoken = await listen(nvda, async () => {
			await nvda.navigateNextLinkUntil(phrase(label, "current"), { maxNavigationAttempts: 12 });
		});

		expect(spoken).toMatch(phrase(label, "link", "current"));
	});

	test("should announce the selected color scheme", async ({ page, nvda }) => {
		const { t } = await createI18n(page, "en-GB");

		const spoken = await listen(nvda, async () => {
			await nvda.perform(nvda.keyboardCommands.moveToNextRadioButton);
		});

		expect(spoken).toMatch(
			phrase(t("ColorSchemeSwitcher.label"), t("ColorSchemeSwitcher.color-schemes.system")),
		);
		expect(spoken).toMatch(/(?<!not )checked/i);
	});
});
