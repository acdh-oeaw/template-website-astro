import type { Page } from "@playwright/test";

import { defaultLocale } from "@/lib/i18n/locales";
import { expect, test } from "~/e2e/lib/test";

test.describe("main navigation", () => {
	test("should skip to main content with skip-link", async ({ createIndexPage }) => {
		const { indexPage } = await createIndexPage(defaultLocale);
		await indexPage.goto();

		await indexPage.page.keyboard.press("Tab");
		await expect(indexPage.skipLink).toBeFocused();

		await indexPage.skipLink.click();
		await expect(indexPage.mainContent).toBeFocused();
	});

	test.describe("should add aria-current attribute to nav links", () => {
		test.use({ viewport: { width: 1440, height: 1024 } });

		test("on desktop", async ({ createIndexPage, page }) => {
			const { indexPage, i18n } = await createIndexPage(defaultLocale);
			await indexPage.goto();

			const homeLink = indexPage.page
				.getByRole("navigation")
				.getByRole("link", {
					name: i18n.t("DefaultHeader.navigation.items.home"),
				})
				.first();
			const imprintLink = indexPage.page.getByRole("navigation").getByRole("link", {
				name: i18n.t("DefaultFooter.navigation.items.imprint"),
			});

			await expect(homeLink).toHaveAttribute("aria-current", "page");
			await expect(imprintLink).not.toHaveAttribute("aria-current", "page");

			await imprintLink.click();
			await page.waitForURL("**/imprint/");

			await expect(homeLink).not.toHaveAttribute("aria-current", "page");
			await expect(imprintLink).toHaveAttribute("aria-current", "page");
		});
	});

	test.describe("should add aria-current attribute to nav links", () => {
		test.use({ viewport: { width: 393, height: 852 } });

		test("on mobile", async ({ createIndexPage, page }) => {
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
	});

	test.describe("should mark links to the current page", () => {
		test.use({ viewport: { width: 1440, height: 1024 } });

		test("in menu and footer", async ({ createImprintPage, createIndexPage, page }) => {
			const { imprintPage, i18n } = await createImprintPage(defaultLocale);
			await imprintPage.goto();

			const footer = page.getByRole("contentinfo");
			const imprintLink = footer.getByRole("link", {
				name: i18n.t("DefaultFooter.navigation.items.imprint"),
			});
			await expect(imprintLink).toHaveCSS("text-decoration-line", "underline");

			const menu = page.locator("navigation-menu").first();
			const button = menu.getByRole("button");
			await expect(button).toHaveCSS("text-decoration-line", "underline");
			await button.click();
			await expect(menu.locator('[aria-current="page"]')).toHaveCSS(
				"text-decoration-line",
				"underline",
			);

			const { indexPage } = await createIndexPage(defaultLocale);
			await indexPage.goto();
			await expect(imprintLink).toHaveCSS("text-decoration-line", "none");
			await expect(button).toHaveCSS("text-decoration-line", "none");
		});
	});

	test.describe("mobile menu", () => {
		test.use({ viewport: { width: 393, height: 852 } });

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

	test.describe("menu", () => {
		test.use({ viewport: { width: 1440, height: 1024 } });

		function getMenu(page: Page) {
			const menu = page.locator("navigation-menu").first();

			return {
				button: menu.getByRole("button"),
				links: menu.getByRole("link"),
				popover: menu.locator("[popover]"),
			};
		}

		/** Also covers the polyfill, in browsers without support for css anchor positioning. */
		test("should open below the button", async ({ createIndexPage }) => {
			const { indexPage } = await createIndexPage(defaultLocale);
			await indexPage.goto();
			const { button, popover } = getMenu(indexPage.page);

			await expect(popover).toBeHidden();
			await button.click();
			await expect(popover).toBeVisible();

			await expect
				.poll(async () => {
					const anchor = (await button.boundingBox())!;
					const box = (await popover.boundingBox())!;
					return {
						x: Math.round(Math.abs(box.x - anchor.x)),
						y: Math.round(Math.abs(box.y - (anchor.y + anchor.height))),
					};
				})
				.toStrictEqual({ x: 0, y: 0 });

			await button.click();
			await expect(popover).toBeHidden();
		});

		test("should not have accessibility violations when open", async ({
			createAccessibilityScanner,
			createIndexPage,
		}) => {
			const { indexPage } = await createIndexPage(defaultLocale);
			await indexPage.goto();
			const { button, popover } = getMenu(indexPage.page);

			await button.click();
			await expect(popover.getByRole("list")).toBeVisible();

			const { getViolations } = await createAccessibilityScanner();
			expect(await getViolations()).toStrictEqual([]);
		});

		test("should close with escape, and when clicking outside", async ({ createIndexPage }) => {
			const { indexPage } = await createIndexPage(defaultLocale);
			await indexPage.goto();
			const { button, popover } = getMenu(indexPage.page);

			await button.press("Enter");
			await expect(popover).toBeVisible();
			await indexPage.page.keyboard.press("Escape");
			await expect(popover).toBeHidden();
			await expect(button).toBeFocused();

			await button.click();
			await expect(popover).toBeVisible();
			await indexPage.title.click();
			await expect(popover).toBeHidden();
		});

		test("should close when focus moves elsewhere", async ({ createIndexPage }) => {
			const { indexPage } = await createIndexPage(defaultLocale);
			await indexPage.goto();
			const { button, links, popover } = getMenu(indexPage.page);

			await button.press("Enter");
			await links.last().focus();
			await expect(popover).toBeVisible();

			const link = indexPage.page.getByRole("contentinfo").getByRole("link").first();
			await link.focus();
			await expect(popover).toBeHidden();
			await expect(link).toBeFocused();
		});

		test.describe("without javascript", () => {
			test.use({ javaScriptEnabled: false });

			test("should open", async ({ createIndexPage }) => {
				const { indexPage } = await createIndexPage(defaultLocale);
				await indexPage.goto();
				const { button, links } = getMenu(indexPage.page);

				await button.click();
				await expect(links.first()).toBeVisible();
			});
		});
	});
});
