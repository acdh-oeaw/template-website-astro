import { env } from "@/config/env.config";
import { normalizeBasePath } from "@/lib/navigation/prefix-href";

export function getUnprefixedPathname(pathname: string): string {
	const _pathname = pathname.slice(normalizeBasePath(env.PUBLIC_APP_BASE_PATH).length);

	const [leadingSlash, _locale, ...segments] = _pathname.split("/");

	if (segments.length === 0) {
		return "/";
	}

	return [leadingSlash, ...segments].join("/");
}
