import { randomBytes } from "node:crypto";

import { assert } from "@acdh-oeaw/lib";

import { subjectPrefix } from "@/config/email.config";
import { env } from "@/config/env.config";
import { defaultLocale, locales } from "@/lib/i18n/locales";
import { expect, test } from "~/e2e/lib/test";

/** The limit applies to the first four groups of an ipv6 address. */
function createAddress(): string {
	const [a, b] = [randomBytes(2).toString("hex"), randomBytes(2).toString("hex")];
	return `2001:db8:${a}:${b}::1`;
}

test.describe("contact page", () => {
	/** Messages are limited per address, and all tests run from the same one. */
	test.beforeEach(async ({ context }) => {
		await context.setExtraHTTPHeaders({ "x-forwarded-for": createAddress() });
	});

	test("should have document title", async ({ createContactPage }) => {
		for (const locale of locales) {
			const { i18n, contactPage } = await createContactPage(locale);
			await contactPage.goto();

			await expect(contactPage.page).toHaveTitle(
				[i18n.t("ContactPage.meta.title"), i18n.messages.metadata.title].join(" | "),
			);
		}
	});

	test("should not have any automatically detectable accessibility issues", async ({
		createAccessibilityScanner,
		createContactPage,
	}) => {
		for (const locale of locales) {
			const { contactPage } = await createContactPage(locale);
			await contactPage.goto();

			const { getViolations } = await createAccessibilityScanner();
			expect(await getViolations()).toStrictEqual([]);
		}
	});

	// oxlint-disable-next-line playwright/no-skipped-test
	test.describe.skip("should not have visible changes", () => {
		test.use({ colorScheme: "light" });

		test("in light mode", async ({ createContactPage }) => {
			for (const locale of locales) {
				const { contactPage } = await createContactPage(locale);
				await contactPage.goto();

				await expect(contactPage.page).toHaveScreenshot({ fullPage: true });
			}
		});
	});

	// oxlint-disable-next-line playwright/no-skipped-test
	test.describe.skip("should not have visible changes", () => {
		test.use({ colorScheme: "dark" });

		test("in dark mode", async ({ createContactPage }) => {
			for (const locale of locales) {
				const { contactPage } = await createContactPage(locale);
				await contactPage.goto();

				await expect(contactPage.page).toHaveScreenshot({ fullPage: true });
			}
		});
	});

	test("should keep submitted values when input is invalid", async ({ createContactPage }) => {
		const { contactPage, i18n } = await createContactPage(defaultLocale);
		await contactPage.goto();

		await contactPage.form.name.fill("Firstname Lastname");
		/** Accepted by browsers, but not by the server. */
		await contactPage.form.email.fill("user@example");
		await contactPage.form.subject.fill("Subject");
		await contactPage.form.message.fill("First line\nSecond line");
		await contactPage.form.submit.click();

		await expect(contactPage.page.getByRole("status")).toContainText(
			i18n.t("ContactPage.form.status.invalid-input"),
		);
		await expect(contactPage.form.name).toHaveValue("Firstname Lastname");
		await expect(contactPage.form.email).toHaveValue("user@example");
		await expect(contactPage.form.subject).toHaveValue("Subject");
		await expect(contactPage.form.message).toHaveValue("First line\nSecond line");
	});

	test.describe("contact form", () => {
		test.skip(() => {
			return env.EMAIL_SERVICE_API_BASE_URL == null;
		}, "Email service disabled.");

		/** Run sequentially. */
		test.describe.configure({ mode: "default" });

		const POLL_INTERVAL_MS = 500;
		const POLL_TIMEOUT_MS = 10_000;

		test.beforeEach(async ({ createEmailService }) => {
			const emailService = createEmailService();
			await emailService.clear();
		});

		test("should send contact form submission via email", async ({
			createContactPage,
			createEmailService,
		}) => {
			const locale = defaultLocale;

			const emailService = createEmailService();

			const { contactPage, i18n } = await createContactPage(locale);
			await contactPage.goto();

			const name = "Lastname, Firstname";
			const email = "user@example.com";
			const subject = "Testing form submission";
			const message = "Test message";

			await contactPage.form.name.fill(name);
			await contactPage.form.email.fill(email);
			await contactPage.form.subject.fill(subject);
			await contactPage.form.message.fill(message);
			await contactPage.form.submit.click();

			await expect(contactPage.page.getByRole("status")).toContainText(
				i18n.t("ContactPage.form.status.success"),
				{
					timeout: 1000,
				},
			);

			await expect
				.poll(
					async () => {
						const data = await emailService.getMessages();
						return data.total;
					},
					{
						message: "Wait for at least one email to appear in Mailpit",
						intervals: [POLL_INTERVAL_MS],
						timeout: POLL_TIMEOUT_MS,
					},
				)
				.toBeGreaterThanOrEqual(1);

			const data = await emailService.getMessages();

			const [msg] = data.messages;
			expect(msg).toBeDefined();
			assert(msg);

			expect(msg.To[0]?.Address).toBe(env.EMAIL_ADDRESS);
			expect(msg.Subject).toBe([subjectPrefix, subject].join(" "));
			expect(msg.From.Address).toBe(env.EMAIL_ADDRESS);

			const { ReplyTo: replyTo, Text: text } = await emailService.getMessage(msg.ID);
			expect(replyTo).toStrictEqual([{ Address: email, Name: name }]);
			expect(text).toContain(message);
		});

		test("should discard submissions which fill in the honeypot field", async ({
			createContactPage,
			createEmailService,
		}) => {
			const emailService = createEmailService();

			const { contactPage, i18n } = await createContactPage(defaultLocale);
			await contactPage.goto();

			await contactPage.form.name.fill("Firstname Lastname");
			await contactPage.form.email.fill("user@example.com");
			await contactPage.form.subject.fill("Subject");
			await contactPage.form.message.fill("Message");
			await contactPage.page
				.locator('input[name="additional-details"]')
				.evaluate((element: HTMLInputElement) => {
					element.value = "Spam";
				});
			await contactPage.form.submit.click();

			await expect(contactPage.page.getByRole("status")).toContainText(
				i18n.t("ContactPage.form.status.success"),
			);

			/** Emails are sent before the page responds, so there is no need to wait. */
			const data = await emailService.getMessages();
			expect(data.total).toBe(0);
		});

		test("should limit messages per address", async ({ context, createContactPage }) => {
			test.skip(env.CONTACT_FORM_TRUSTED_PROXY_COUNT === 0, "Rate limit disabled.");

			const { contactPage, i18n } = await createContactPage(defaultLocale);
			const { form, page } = contactPage;
			const status = page.getByRole("status");
			await contactPage.goto();

			async function send() {
				await form.name.fill("Firstname Lastname");
				await form.email.fill("user@example.com");
				await form.subject.fill("Subject");
				await form.message.fill("Message");
				const response = page.waitForResponse((response) => {
					return response.request().method() === "POST";
				});
				await form.submit.click();
				return (await response).status();
			}

			const address = createAddress();
			await context.setExtraHTTPHeaders({ "x-forwarded-for": `192.0.2.1, ${address}` });

			for (let index = 0; index < 5; index++) {
				expect(await send()).toBe(200);
				await expect(status).toContainText(i18n.t("ContactPage.form.status.success"));
			}

			expect(await send()).toBe(429);
			await expect(status).toContainText(i18n.t("ContactPage.form.status.too-many-messages"));
			await expect(form.message).toHaveValue("Message");

			/** Clients can choose all addresses except for the last one, which the proxy adds. */
			await context.setExtraHTTPHeaders({ "x-forwarded-for": `198.51.100.1, ${address}` });
			expect(await send()).toBe(429);

			await context.setExtraHTTPHeaders({ "x-forwarded-for": `192.0.2.1, ${createAddress()}` });
			expect(await send()).toBe(200);
		});

		test("should not send messages without client address", async ({
			context,
			createContactPage,
		}) => {
			test.skip(env.CONTACT_FORM_TRUSTED_PROXY_COUNT === 0, "Rate limit disabled.");

			const { contactPage, i18n } = await createContactPage(defaultLocale);
			const { form, page } = contactPage;
			await context.setExtraHTTPHeaders({});
			await contactPage.goto();

			await form.name.fill("Firstname Lastname");
			await form.email.fill("user@example.com");
			await form.subject.fill("Subject");
			await form.message.fill("Message");
			const response = page.waitForResponse((response) => {
				return response.request().method() === "POST";
			});
			await form.submit.click();

			expect((await response).status()).toBe(502);
			await expect(page.getByRole("status")).toContainText(
				i18n.t("ContactPage.form.status.unknown-error"),
			);
		});
	});
});
