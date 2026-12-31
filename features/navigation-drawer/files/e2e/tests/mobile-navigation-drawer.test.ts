import type { Page } from "@playwright/test";

import { defaultLocale } from "@/lib/i18n/locales";
import type { I18n } from "~/e2e/lib/fixtures/i18n";
import { expect, test } from "~/e2e/lib/test";

function getDrawer(page: Page, i18n: I18n) {
	const label = i18n.t("DefaultHeader.navigation.menu.label");
	const dialog = page.getByRole("dialog", { name: label });

	return {
		button: page.getByRole("button", { name: label }),
		close: dialog.getByRole("button", { name: i18n.t("DefaultHeader.navigation.menu.close") }),
		dialog,
		navigation: dialog.getByRole("navigation", { name: label }),
	};
}

test.describe("mobile navigation drawer", () => {
	test.use({ viewport: { width: 393, height: 852 } });

	test("should close with escape and button", async ({ createIndexPage }) => {
		const { indexPage, i18n } = await createIndexPage(defaultLocale);
		await indexPage.goto();
		const { page } = indexPage;
		const { button, close, dialog, navigation } = getDrawer(page, i18n);

		await button.press("Enter");
		await expect(dialog).toBeVisible();
		await navigation.getByRole("link").first().focus();
		await page.keyboard.press("Escape");
		await expect(dialog).toBeHidden();
		await expect(button).toBeFocused();

		await button.press("Enter");
		await close.click();
		await expect(dialog).toBeHidden();
		await expect(button).toBeFocused();
	});

	test("should close with click on backdrop, but not on panel", async ({ createIndexPage }) => {
		const { indexPage, i18n } = await createIndexPage(defaultLocale);
		await indexPage.goto();
		const { page } = indexPage;
		const { button, dialog } = getDrawer(page, i18n);

		await button.click();
		/** Waits until the panel stops moving. */
		await dialog.click({ position: { x: 100, y: 800 } });
		await expect(dialog).toBeVisible();
		await page.mouse.click(10, 400);
		await expect(dialog).toBeHidden();
	});

	test("should mark link to the current page", async ({ createImprintPage }) => {
		const { imprintPage, i18n } = await createImprintPage(defaultLocale);
		await imprintPage.goto();
		const { button, navigation } = getDrawer(imprintPage.page, i18n);

		await button.click();
		await navigation.locator("summary").first().click();
		await expect(navigation.locator('[aria-current="page"]')).toBeVisible();
	});

	test("should make the page inert", async ({ createIndexPage }) => {
		const { indexPage, i18n } = await createIndexPage(defaultLocale);
		await indexPage.goto();
		const { page } = indexPage;
		const { button, dialog } = getDrawer(page, i18n);

		await expect(page.getByRole("main")).toBeVisible();
		await button.click();
		await expect(dialog).toBeVisible();
		/** Focus can also move to the browser itself, but not to the page. */
		for (let index = 0; index < 12; index++) {
			await page.keyboard.press("Tab");
			await expect(page.locator(":focus:not(body, dialog, dialog *)")).toHaveCount(0);
		}
	});

	test("should close when the button is hidden on large screens", async ({ createIndexPage }) => {
		const { indexPage, i18n } = await createIndexPage(defaultLocale);
		await indexPage.goto();
		const { page } = indexPage;
		const { button, dialog } = getDrawer(page, i18n);

		await button.click();
		await expect(dialog).toBeVisible();
		await page.setViewportSize({ width: 1440, height: 1024 });
		await expect(page.locator("dialog[open]")).toHaveCount(0);
	});

	test("should stay open when closing the search dialog with escape", async ({
		createIndexPage,
	}) => {
		const { indexPage, i18n } = await createIndexPage(defaultLocale);
		await indexPage.goto();
		const { page } = indexPage;
		const { button, dialog } = getDrawer(page, i18n);
		const label = i18n.t("SearchDialog.trigger");
		const searchDialog = page.getByRole("dialog", { name: label });

		await button.click();
		await dialog.getByRole("button", { name: label }).click();
		await expect(searchDialog.getByRole("textbox")).toBeFocused();
		await page.keyboard.press("Escape");
		await expect(searchDialog).toBeHidden();
		await expect(dialog).toBeVisible();
		await expect(dialog.getByRole("button", { name: label })).toBeFocused();
	});

	test("should not have accessibility violations when open", async ({
		createAccessibilityScanner,
		createIndexPage,
	}) => {
		const { indexPage, i18n } = await createIndexPage(defaultLocale);
		await indexPage.goto();
		const { button, dialog, navigation } = getDrawer(indexPage.page, i18n);

		await button.click();
		await expect(dialog).toBeVisible();
		await navigation.locator("summary").first().click();

		const { getViolations } = await createAccessibilityScanner();
		expect(await getViolations()).toStrictEqual([]);
	});
});
