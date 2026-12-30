import { defaultLocale } from "@/lib/i18n/locales";
import { expect, test } from "~/e2e/lib/test";

test.describe("search", () => {
	test.use({ viewport: { width: 1440, height: 1024 } });

	test("should search in dialog", async ({ createAccessibilityScanner, createIndexPage }) => {
		const { indexPage, i18n } = await createIndexPage(defaultLocale);
		const { page } = indexPage;
		await indexPage.goto();

		const label = i18n.t("SearchDialog.trigger");
		await page.getByRole("button", { name: label }).click();
		const dialog = page.getByRole("dialog", { name: label });
		await expect(dialog).toBeVisible();

		const input = dialog.getByRole("textbox");
		await expect(input).toBeFocused();
		await input.fill("imprint");
		await expect(dialog.getByRole("listitem").getByRole("link").first()).toBeVisible();
		await expect(dialog.getByRole("status")).toHaveText(/imprint/);

		const { getViolations } = await createAccessibilityScanner();
		expect(await getViolations()).toStrictEqual([]);

		await dialog.getByRole("button", { name: i18n.t("SearchDialog.close") }).click();
		await expect(dialog).toBeHidden();

		await page.getByRole("button", { name: label }).click();
		await expect(input).toHaveCount(1);
		await expect(input).toBeFocused();
	});
});
