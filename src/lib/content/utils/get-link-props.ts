import type { ValueForReading } from "@keystatic/core";

import type { createLinkSchema } from "@/lib/content/keystatic/utils/create-link-schema";
import { createHref } from "@/lib/navigation/create-href";

export type LinkSchema = ValueForReading<ReturnType<typeof createLinkSchema>>;

/** Returns internal links without prefix, because `<Link>` adds it, except for downloads. */
// oxlint-disable-next-line typescript/explicit-module-boundary-types
export function getLinkProps(params: LinkSchema) {
	switch (params.discriminant) {
		case "download": {
			return {
				download: true,
				href: createHref(params.value),
			};
		}

		case "external": {
			return {
				href: params.value,
			};
		}

		case "hash": {
			return {
				href: params.value,
			};
		}

		case "search": {
			return {
				href: `/search${params.value.search}${params.value.hash}`,
			};
		}

		case "pages": {
			return {
				href: `/${params.value.id}${params.value.hash}`,
			};
		}
	}
}
