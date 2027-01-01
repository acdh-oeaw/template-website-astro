import { getIntlLanguage, type IntlLocale } from "@/lib/i18n/locales";
import type messages from "~/messages/en.json";

type Messages = typeof messages;

// oxlint-disable-next-line typescript/explicit-module-boundary-types
export async function getIntlMessages(locale: IntlLocale) {
	const language = getIntlLanguage(locale);

	const messages = (await import(`../../../messages/${language}.json`)) as Messages;

	switch (language) {
		case "de": {
			await import("@valibot/i18n/de");
			break;
		}

		case "en": {
			/** Default messages. */
			break;
		}
	}

	return messages;
}

export type IntlMessages = Awaited<ReturnType<typeof getIntlMessages>>;
