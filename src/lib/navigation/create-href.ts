import { env } from "@/config/env.config";
import type { IntlLocale } from "@/lib/i18n/locales";
import { localeToPrefix } from "@/lib/i18n/routing";
import { prefixHref } from "@/lib/navigation/prefix-href";

/**
 * Adds the base path, and for pages, the prefix of the locale and a trailing slash, to a path on this website, for
 * example `/about?page=2#team`. Omit the locale for files and routes which are not localized, like `/icon.svg`.
 *
 * Do not use this for links in components: `<Link>` expects paths without prefix, and calls this function.
 */
export function createHref(href: string, locale?: IntlLocale): string {
	return prefixHref(href, {
		basePath: env.PUBLIC_APP_BASE_PATH,
		localePrefix: locale != null ? localeToPrefix[locale] : undefined,
	});
}
