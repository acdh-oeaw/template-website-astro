import type { Page } from "@playwright/test";

import { defaultLocale } from "@/lib/i18n/locales";
import type { I18n } from "~/e2e/lib/fixtures/i18n";
import { expect, test } from "~/e2e/lib/test";

const attribute = "data-color-scheme";
const storageKey = "color-scheme";

function getRadio(page: Page, i18n: I18n, colorScheme: "system" | "light" | "dark") {
	return page
		.getByRole("radiogroup", { name: i18n.t("ColorSchemeSwitcher.label") })
		.getByRole("radio", { name: i18n.t(`ColorSchemeSwitcher.color-schemes.${colorScheme}`) });
}

/** The page background shows which color scheme is actually used. */
async function expectBackground(page: Page, colorScheme: "light" | "dark") {
	await expect
		.poll(() => {
			return page.evaluate(() => {
				const canvas = document.createElement("canvas").getContext("2d")!;
				canvas.fillStyle = getComputedStyle(document.documentElement).backgroundColor;
				canvas.fillRect(0, 0, 1, 1);
				return canvas.getImageData(0, 0, 1, 1).data[0]! > 127 ? "light" : "dark";
			});
		})
		.toBe(colorScheme);
}

test.describe("color scheme", () => {
	for (const colorScheme of ["light", "dark"] as const) {
		test.describe(`with ${colorScheme} system preference`, () => {
			test.use({ colorScheme });

			const other = colorScheme === "light" ? "dark" : "light";

			test("should follow system preference by default", async ({ createIndexPage }) => {
				const { indexPage, i18n } = await createIndexPage(defaultLocale);
				const { page } = indexPage;
				await indexPage.goto();

				await expect(getRadio(page, i18n, "system")).toBeChecked();
				await expect(page.locator("html")).not.toHaveAttribute(attribute);
				await expectBackground(page, colorScheme);
			});

			test("should override system preference, and go back to it", async ({ createIndexPage }) => {
				const { indexPage, i18n } = await createIndexPage(defaultLocale);
				const { page } = indexPage;
				await indexPage.goto();

				await getRadio(page, i18n, other).press("Space");
				await expect(page.locator("html")).toHaveAttribute(attribute, other);
				await expectBackground(page, other);

				await page.reload();
				await expect(getRadio(page, i18n, other)).toBeChecked();
				await expect(page.locator("html")).toHaveAttribute(attribute, other);
				await expectBackground(page, other);

				await getRadio(page, i18n, "system").press("Space");
				await expect(page.locator("html")).not.toHaveAttribute(attribute);
				await expectBackground(page, colorScheme);
			});
		});
	}

	test.describe("without javascript", () => {
		test.use({ colorScheme: "dark", javaScriptEnabled: false });

		test("should follow system preference", async ({ createIndexPage }) => {
			const { indexPage } = await createIndexPage(defaultLocale);
			await indexPage.goto();
			await expect(indexPage.page.locator("html")).toHaveCSS("color-scheme", "light dark");
			await expectBackground(indexPage.page, "dark");
		});
	});

	test.describe("with light system preference", () => {
		test.use({ colorScheme: "light" });

		test("should ignore invalid stored values", async ({ createIndexPage }) => {
			const { indexPage, i18n } = await createIndexPage(defaultLocale);
			const { page } = indexPage;
			await page.addInitScript((key) => {
				localStorage.setItem(key, "invalid");
			}, storageKey);
			await indexPage.goto();

			await expect(getRadio(page, i18n, "system")).toBeChecked();
			await expect(page.locator("html")).not.toHaveAttribute(attribute);
		});

		test("should not animate colors when switching", async ({ createIndexPage }) => {
			const { indexPage, i18n } = await createIndexPage(defaultLocale);
			const { page } = indexPage;
			await indexPage.goto();
			await expect(getRadio(page, i18n, "system")).toBeChecked();

			await page.evaluate(() => {
				document.addEventListener("transitionrun", (event) => {
					if (event.propertyName === "color") {
						document.body.dataset.transition = "true";
					}
				});
			});
			await getRadio(page, i18n, "dark").press("Space");
			await expectBackground(page, "dark");
			/** Transitions would start in one of the next frames. */
			await page.evaluate(() => {
				return new Promise((resolve) => {
					setTimeout(resolve, 100);
				});
			});
			await expect(page.locator("body")).not.toHaveAttribute("data-transition");
		});

		test("should sync between tabs", async ({ context, createIndexPage }) => {
			const { indexPage, i18n } = await createIndexPage(defaultLocale);
			const { page } = indexPage;
			await indexPage.goto();
			const otherPage = await context.newPage();
			await otherPage.goto(indexPage.url);
			await expect(getRadio(otherPage, i18n, "system")).toBeChecked();

			await getRadio(page, i18n, "dark").press("Space");
			await expect(getRadio(otherPage, i18n, "dark")).toBeChecked();
			await expect(otherPage.locator("html")).toHaveAttribute(attribute, "dark");

			await page.evaluate(() => {
				localStorage.clear();
			});
			await expect(getRadio(otherPage, i18n, "system")).toBeChecked();
			await expect(otherPage.locator("html")).not.toHaveAttribute(attribute);
		});

		test("should keep choice when navigating, even if it cannot be stored", async ({
			createIndexPage,
		}) => {
			const { indexPage, i18n } = await createIndexPage(defaultLocale);
			const { page } = indexPage;
			await page.addInitScript(() => {
				Object.defineProperty(window, "localStorage", {
					get() {
						throw new DOMException("The operation is insecure.", "SecurityError");
					},
				});
			});
			await indexPage.goto();

			await getRadio(page, i18n, "dark").press("Space");
			await expect(page.locator("html")).toHaveAttribute(attribute, "dark");

			await page
				.getByRole("contentinfo")
				.getByRole("link", { name: i18n.t("DefaultFooter.navigation.items.contact") })
				.click();
			await expect(page).toHaveURL(/\/contact\/$/);
			await expect(page.locator("html")).toHaveAttribute(attribute, "dark");
			await expect(getRadio(page, i18n, "dark")).toBeChecked();
		});
	});
});
