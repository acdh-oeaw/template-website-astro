import type { ContentReader } from "@/lib/content/get-singleton";
import type { IntlLocale } from "@/lib/i18n/locales";

/** Returns `undefined` if the page does not exist, or is not translated. */
// oxlint-disable-next-line typescript/explicit-module-boundary-types
export async function getPage(content: ContentReader, locale: IntlLocale, id: string) {
	const page = await content.withLocale(locale).entry("pages", id);

	return page?.isTranslated ? page.data : undefined;
}

export type Page = NonNullable<Awaited<ReturnType<typeof getPage>>>;
