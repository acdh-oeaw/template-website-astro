import { getLinkProps } from "@/lib/content/get-link-props";
import { type ContentReader, getSingleton } from "@/lib/content/get-singleton";
import type { IntlLocale } from "@/lib/i18n/locales";
import type { NavigationItem, NavigationMenuItem } from "@/lib/navigation/navigation";

function createItems<T>(items: Array<T>): Record<string, T> {
	return Object.fromEntries(
		items.map((item, index) => {
			return [`item-${String(index)}`, item];
		}),
	);
}

export async function getNavigation(
	content: ContentReader,
	locale: IntlLocale,
): Promise<Record<string, NavigationItem>> {
	const { links } = await getSingleton(content, locale, "navigation");

	return createItems(
		links.map((item): NavigationItem => {
			switch (item.type) {
				case "menu": {
					return {
						type: "menu",
						label: item.data.label,
						children: createItems(
							item.data.items.map((item): NavigationMenuItem => {
								return item.type === "separator"
									? { type: "separator" }
									: { type: "link", href: getLinkProps(item).href, label: item.data.label };
							}),
						),
					};
				}

				case "separator": {
					return { type: "separator" };
				}

				case "page":
				case "url": {
					return { type: "link", href: getLinkProps(item).href, label: item.data.label };
				}
			}
		}),
	);
}
