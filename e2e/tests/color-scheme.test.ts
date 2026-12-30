import { defaultLocale } from "@/lib/i18n/locales";
import { expect, test } from "~/e2e/lib/test";

test.describe("color scheme", () => {
	test.describe("should set color mode according to system preference", () => {
		test.use({ colorScheme: "no-preference" });

		test("with no preference", async ({ createIndexPage }) => {
			const { indexPage } = await createIndexPage(defaultLocale);
			await indexPage.goto();
			await expect(indexPage.page.locator("html")).toHaveAttribute("data-ui-color-scheme", "light");
		});
	});

	test.describe("should set color mode according to system preference", () => {
		test.use({ colorScheme: "light" });

		test("in light mode", async ({ createIndexPage }) => {
			const { indexPage } = await createIndexPage(defaultLocale);
			await indexPage.goto();
			await expect(indexPage.page.locator("html")).toHaveAttribute("data-ui-color-scheme", "light");
		});
	});

	test.describe("should set color mode according to system preference", () => {
		test.use({ colorScheme: "dark" });

		test("in dark mode", async ({ createIndexPage }) => {
			const { indexPage } = await createIndexPage(defaultLocale);
			await indexPage.goto();
			await expect(indexPage.page.locator("html")).toHaveAttribute("data-ui-color-scheme", "dark");
		});
	});

	test.describe("should support switching color scheme", () => {
		test.use({ colorScheme: "light" });

		test("and keep it when reloading", async ({ createIndexPage }) => {
			const { indexPage, i18n } = await createIndexPage(defaultLocale);
			const { page } = indexPage;
			await indexPage.goto();

			const html = page.locator("html");
			const switcher = page.getByRole("radiogroup", { name: i18n.t("ColorSchemeSwitcher.label") });
			const system = switcher.getByRole("radio", {
				name: i18n.t("ColorSchemeSwitcher.color-schemes.system"),
			});
			const dark = switcher.getByRole("radio", {
				name: i18n.t("ColorSchemeSwitcher.color-schemes.dark"),
			});

			await expect(system).toBeChecked();

			await dark.press("Space");
			await expect(dark).toBeChecked();
			await expect(html).toHaveAttribute("data-ui-color-scheme", "dark");

			await page.reload();
			await expect(dark).toBeChecked();
			await expect(html).toHaveAttribute("data-ui-color-scheme", "dark");
		});
	});
});
