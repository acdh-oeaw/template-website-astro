import { addTrailingSlash } from "@acdh-oeaw/lib";

export interface PagefindSection {
	/** Html with `<mark>`. */
	excerpt: string;
	title: string;
	url: string;
}

interface PagefindPage {
	/** Html with `<mark>`. */
	excerpt: string;
	meta: { title?: string };
	sub_results: Array<PagefindSection>;
	url: string;
}

/** The parts which we use, because the package has no types for the browser. */
interface Pagefind {
	options: (options: { baseUrl: string }) => Promise<void>;
	search: (query: string) => Promise<{
		results: Array<{ data: () => Promise<PagefindPage> }>;
	}>;
}

/** Is created after the build, so it does not exist in the development server. */
export async function loadPagefind(): Promise<Pagefind> {
	const baseUrl = addTrailingSlash(import.meta.env.BASE_URL);
	const url = `${baseUrl}pagefind/pagefind.js`;
	const pagefind = (await import(/* @vite-ignore */ url)) as Pagefind;
	await pagefind.options({ baseUrl });

	return pagefind;
}
