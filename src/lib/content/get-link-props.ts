export type PageLink = {
	type: "page";
	data: { label: string; page: string; hash?: string | undefined };
};
export type UrlLink = { type: "url"; data: { label: string; href: string } };

/** Returns internal links without prefix, because `<Link>` adds it. */
export function getLinkProps(link: PageLink | UrlLink): { href: string } {
	switch (link.type) {
		case "page": {
			return { href: `/${link.data.page}${link.data.hash ?? ""}` };
		}

		case "url": {
			return { href: link.data.href };
		}
	}
}
