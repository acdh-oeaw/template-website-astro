import { defaultLocale } from "@/lib/i18n/locales";
import { expect, test } from "~/e2e/lib/test";

test.describe("mobile navigation menu", () => {
	test.use({ viewport: { width: 393, height: 852 } });

	test("should add aria-current attribute to nav links", async ({ createIndexPage, page }) => {
		const { indexPage, i18n } = await createIndexPage(defaultLocale);
		await indexPage.goto();

		const menuButton = indexPage.page.getByRole("navigation").getByRole("button");

		await expect(menuButton).toHaveAttribute("aria-expanded", "false");
		await menuButton.click();
		await expect(menuButton).toHaveAttribute("aria-expanded", "true");

		const homeLink = indexPage.page
			.getByRole("link", {
				name: i18n.t("DefaultHeader.navigation.items.home"),
			})
			.first();
		const imprintLink = indexPage.page.getByRole("link", {
			name: i18n.t("DefaultFooter.navigation.items.imprint"),
		});

		await expect(homeLink).toHaveAttribute("aria-current", "page");
		await expect(imprintLink).not.toHaveAttribute("aria-current", "page");

		await imprintLink.click();
		await page.waitForURL("**/imprint/");

		await indexPage.page.getByRole("navigation").getByRole("button").click();

		await expect(homeLink).not.toHaveAttribute("aria-current", "page");
		await expect(imprintLink).toHaveAttribute("aria-current", "page");
	});

	test("should close with escape", async ({ createIndexPage }) => {
		const { indexPage, i18n } = await createIndexPage(defaultLocale);
		await indexPage.goto();
		const { page } = indexPage;
		const label = i18n.t("DefaultHeader.navigation.menu.label");
		const button = page.getByRole("button", { name: label });
		const navigation = page.getByRole("navigation", { name: label });

		await button.press("Enter");
		await navigation.getByRole("link").first().focus();
		await page.keyboard.press("Escape");
		await expect(navigation).toBeHidden();
		await expect(button).toHaveAttribute("aria-expanded", "false");
		await expect(button).toBeFocused();
	});

	test("should stay open when closing the search dialog with escape", async ({
		createIndexPage,
	}) => {
		const { indexPage, i18n } = await createIndexPage(defaultLocale);
		await indexPage.goto();
		const { page } = indexPage;
		const label = i18n.t("DefaultHeader.navigation.menu.label");
		const searchLabel = i18n.t("SearchDialog.trigger");
		const searchButton = page.getByRole("button", { name: searchLabel });
		const dialog = page.getByRole("dialog", { name: searchLabel });

		await page.getByRole("button", { name: label }).click();
		await searchButton.click();
		await expect(dialog.getByRole("textbox")).toBeFocused();
		await page.keyboard.press("Escape");
		await expect(dialog).toBeHidden();
		await expect(page.getByRole("navigation", { name: label })).toBeVisible();
		await expect(searchButton).toBeFocused();
	});

	test("should not have accessibility violations when open", async ({
		createAccessibilityScanner,
		createIndexPage,
	}) => {
		const { indexPage, i18n } = await createIndexPage(defaultLocale);
		await indexPage.goto();
		const { page } = indexPage;
		const label = i18n.t("DefaultHeader.navigation.menu.label");

		await page.getByRole("button", { name: label }).click();
		const navigation = page.getByRole("navigation", { name: label });
		await expect(navigation).toBeVisible();
		await navigation.locator("summary").first().click();

		const { getViolations } = await createAccessibilityScanner();
		expect(await getViolations()).toStrictEqual([]);
	});
});
