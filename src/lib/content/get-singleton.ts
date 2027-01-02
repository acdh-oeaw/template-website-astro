import type { config } from "@/cms/config";
import type { IntlLocale } from "@/lib/i18n/locales";

/** `Astro.locals.content`. */
export type ContentReader = App.Locals["content"];

type SingletonName = keyof (typeof config)["singletons"];

/** Pages cannot be rendered without singletons, so these must exist in all languages. */
// oxlint-disable-next-line typescript/explicit-module-boundary-types
export async function getSingleton<TName extends SingletonName>(
	content: ContentReader,
	locale: IntlLocale,
	name: TName,
) {
	const singleton = await content.withLocale(locale).singleton(name);

	if (!singleton?.isTranslated) {
		throw new Error(`Missing content for "${name}" in locale "${locale}".`);
	}

	return singleton.data;
}
