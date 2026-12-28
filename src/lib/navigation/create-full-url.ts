import { env } from "@/config/env.config";
import type { IntlLocale } from "@/lib/i18n/locales";
import { createHref } from "@/lib/navigation/create-href";

/** Same as `createHref`, but returns an absolute url, for example for metadata. */
export function createFullUrl(href: string, locale?: IntlLocale): URL {
	return new URL(createHref(href, locale), env.PUBLIC_APP_BASE_URL);
}
