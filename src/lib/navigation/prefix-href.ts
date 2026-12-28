import { addTrailingSlash } from "@acdh-oeaw/lib";

interface PrefixHrefParams {
	basePath?: string;
	/** Prefix of a locale, for example `en`. Pathnames without one are not pages, and don't get a trailing slash. */
	localePrefix?: string;
}

/** Whether a href is a path on this website, and not relative, or the url of another website. */
export function isInternalHref(href: string): boolean {
	return href.startsWith("/") && !href.startsWith("//");
}

export function normalizeBasePath(basePath: string | undefined): string {
	const path = basePath?.replaceAll(/^\/+|\/+$/g, "") ?? "";

	return path !== "" ? `/${path}` : "";
}

/** Only changes the pathname of a href, and keeps search params and hash as they are. */
export function prefixHref(href: string, params: PrefixHrefParams): string {
	if (!isInternalHref(href)) {
		return href;
	}

	const { basePath, localePrefix } = params;

	const index = href.search(/[#?]/);
	const pathname = index === -1 ? href : href.slice(0, index);
	const rest = index === -1 ? "" : href.slice(index);

	const base = normalizeBasePath(basePath);

	if (localePrefix == null) {
		return base + pathname + rest;
	}

	const prefixed = `${base}/${localePrefix}${pathname}`;
	const isFile = pathname.split("/").at(-1)!.includes(".");

	return (isFile ? prefixed : addTrailingSlash(prefixed)) + rest;
}
