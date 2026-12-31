import { defaultLocale } from "@/lib/i18n/locales";
import { expect, test } from "~/e2e/lib/test";

test.describe("without javascript", () => {
	test.use({ javaScriptEnabled: false });

	test.describe("on small screens", () => {
		test.use({ viewport: { width: 393, height: 852 } });

		test("should show navigation instead of button", async ({ createIndexPage }) => {
			const { indexPage, i18n } = await createIndexPage(defaultLocale);
			await indexPage.goto();
			const { page } = indexPage;
			const label = i18n.t("DefaultHeader.navigation.menu.label");
			const navigation = page.getByRole("navigation", { name: label });

			await expect(page.getByRole("button", { name: label })).toBeHidden();
			await expect(navigation.getByRole("link").first()).toBeVisible();

			await navigation.locator("summary").first().click();
			await navigation.locator("details").first().getByRole("link").first().click();
			await expect(page).not.toHaveURL(indexPage.url);
		});
	});

	test.describe("on large screens", () => {
		test.use({ viewport: { width: 1440, height: 1024 } });

		test("should only show main navigation", async ({ createIndexPage }) => {
			const { indexPage, i18n } = await createIndexPage(defaultLocale);
			await indexPage.goto();
			const { page } = indexPage;

			await expect(
				page
					.getByRole("navigation", { name: i18n.t("DefaultHeader.navigation.label"), exact: true })
					.getByRole("link")
					.first(),
			).toBeVisible();
			await expect(
				page.getByRole("navigation", { name: i18n.t("DefaultHeader.navigation.menu.label") }),
			).toBeHidden();
			await expect(
				page.getByRole("radiogroup", { name: i18n.t("ColorSchemeSwitcher.label") }),
			).toBeHidden();
		});
	});
});
