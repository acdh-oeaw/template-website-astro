import { type ContentReader, getSingleton } from "@/lib/content/get-singleton";
import type { IntlLocale } from "@/lib/i18n/locales";

// oxlint-disable-next-line typescript/explicit-module-boundary-types
export function getMetadata(content: ContentReader, locale: IntlLocale) {
	return getSingleton(content, locale, "metadata");
}
