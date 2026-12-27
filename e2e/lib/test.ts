import { createUrl } from "@acdh-oeaw/lib";
import { test as base } from "@playwright/test";

import { env } from "@/config/env.config";
import { defaultLocale, type IntlLocale } from "@/lib/i18n/locales";
import { type AccessibilityScanner, createAccessibilityScanner } from "~/e2e/lib/fixtures/a11y";
import { ContactPage } from "~/e2e/lib/fixtures/contact-page";
import { createEmailService, type EmailService } from "~/e2e/lib/fixtures/email-service";
import { createI18n, type I18n, type WithI18n } from "~/e2e/lib/fixtures/i18n";
import { ImprintPage } from "~/e2e/lib/fixtures/imprint-page";
import { IndexPage } from "~/e2e/lib/fixtures/index-page";

interface Fixtures {
	// oxlint-disable-next-line typescript/no-invalid-void-type
	beforeEachTest: void;

	createAccessibilityScanner: () => Promise<AccessibilityScanner>;
	createEmailService: () => EmailService;
	createI18n: (locale: IntlLocale) => Promise<I18n>;
	createContactPage: (locale: IntlLocale) => Promise<WithI18n<{ contactPage: ContactPage }>>;
	createImprintPage: (locale: IntlLocale) => Promise<WithI18n<{ imprintPage: ImprintPage }>>;
	createIndexPage: (locale: IntlLocale) => Promise<WithI18n<{ indexPage: IndexPage }>>;
}

export const test = base.extend<Fixtures>({
	/** @see {@link https://playwright.dev/docs/test-fixtures#adding-global-beforeeachaftereach-hooks} */
	beforeEachTest: [
		async ({ context }, use) => {
			if (env.PUBLIC_APP_MATOMO_BASE_URL != null) {
				/**
				 * Serve an empty matomo script, so tests don't depend on the matomo server, and commands stay
				 * in `window._paq`, where they can be inspected.
				 */
				const scriptUrl = String(
					createUrl({ baseUrl: env.PUBLIC_APP_MATOMO_BASE_URL, pathname: "/matomo.js" }),
				);

				await context.route(scriptUrl, (route) => {
					return route.fulfill({ status: 200, body: "", contentType: "text/javascript" });
				});

				/** Ensure no page views are ever sent to the matomo server. */
				const trackerUrl = String(
					createUrl({ baseUrl: env.PUBLIC_APP_MATOMO_BASE_URL, pathname: "/matomo.php**" }),
				);

				await context.route(trackerUrl, (route) => {
					return route.fulfill({ status: 204, body: "" });
				});
			}

			await use();
		},
		{ auto: true },
	],

	async createAccessibilityScanner({ page }, use) {
		await use(() => {
			return createAccessibilityScanner(page);
		});
	},

	async createEmailService({ request }, use) {
		await use(() => {
			return createEmailService(request);
		});
	},

	async createI18n({ page }, use) {
		await use((locale) => {
			return createI18n(page, locale);
		});
	},

	async createContactPage({ page }, use) {
		async function createContactPage(locale = defaultLocale) {
			const i18n = await createI18n(page, locale);
			const contactPage = new ContactPage(page, locale, i18n);
			return { i18n, contactPage };
		}

		await use(createContactPage);
	},

	async createImprintPage({ page }, use) {
		async function createImprintPage(locale = defaultLocale) {
			const i18n = await createI18n(page, locale);
			const imprintPage = new ImprintPage(page, locale, i18n);
			return { i18n, imprintPage };
		}

		await use(createImprintPage);
	},

	async createIndexPage({ page }, use) {
		async function createIndexPage(locale = defaultLocale) {
			const i18n = await createI18n(page, locale);
			const indexPage = new IndexPage(page, locale, i18n);
			return { i18n, indexPage };
		}

		await use(createIndexPage);
	},
});

export { expect } from "@playwright/test";
