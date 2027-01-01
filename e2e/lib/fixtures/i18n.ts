import type { Page } from "@playwright/test";
import { createFormatter, createTranslator } from "use-intl";

import { defaultLocale, getIntlLanguage, type IntlLocale } from "@/lib/i18n/locales";
import type { IntlMessages } from "@/lib/i18n/messages";
import metadata from "~/content/metadata/index.json" with { type: "json" };
import type messages from "~/messages/en.json";

export interface I18n {
	t: ReturnType<typeof createTranslator<IntlMessages>>;
	format: ReturnType<typeof createFormatter>;
	messages: IntlMessages;
	metadata: Metadata;
}

export async function createI18n(_page: Page, locale = defaultLocale): Promise<I18n> {
	const messages = await getIntlMessages(locale);

	return {
		t: createTranslator({ locale, messages }),
		format: createFormatter({ locale }),
		messages,
		metadata: metadata.translations[locale],
	};
}

export type WithI18n<T> = T & { i18n: I18n };

/**
 * Copied from `@/lib/i18n/messages.ts` because `playwright` needs import attributes
 * for json imports.
 */

type Messages = typeof messages;
type Metadata = (typeof metadata)["translations"][IntlLocale];

async function getIntlMessages(locale: IntlLocale) {
	const language = getIntlLanguage(locale);

	const { default: messages } = (await import(`~/messages/${language}.json`, {
		with: { type: "json" },
	})) as { default: Messages };

	return messages;
}
