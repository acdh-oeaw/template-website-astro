/**
 * Changes the urls of all links in rich text, including those in custom blocks, for example in the caption of a figure.
 *
 * Paths which editors add by hand, like `/imprint`, have no locale prefix. Links to entries, like `entry:pages/about`, do
 * after `resolveLinks()`, so this needs to be called before.
 */
export function prefixLinks<T>(value: T, createHref: (href: string) => string): T {
	function visit(value: unknown): unknown {
		if (Array.isArray(value)) {
			return value.map(visit);
		}

		if (typeof value !== "object" || value == null) {
			return value;
		}

		if ("type" in value && value.type === "link" && "attrs" in value) {
			const attrs = value.attrs as { href: string };

			return { ...value, attrs: { ...attrs, href: createHref(attrs.href) } };
		}

		return Object.fromEntries(
			Object.entries(value).map(([key, item]) => {
				return [key, visit(item)];
			}),
		);
	}

	return visit(value) as T;
}
