import type { APIContext } from "astro";

import { getMetadata } from "@/lib/i18n/get-metadata";
import { createHref } from "@/lib/navigation/create-href";

export async function GET(context: APIContext): Promise<Response> {
	const { content, locale } = context.locals;
	const meta = await getMetadata(content, locale);

	const manifest = {
		name: meta.manifest.name,
		short_name: meta.manifest["short-name"],
		description: meta.manifest.description,
		icons: [
			{ src: createHref("/icon.svg"), sizes: "any", type: "image/svg+xml" },
			{
				src: createHref("/icon-maskable.svg"),
				sizes: "any",
				type: "image/svg+xml",
				purpose: "maskable",
			},
			{ src: createHref("/android-chrome-192x192.png"), sizes: "192x192", type: "image/png" },
			{ src: createHref("/android-chrome-512x512.png"), sizes: "512x512", type: "image/png" },
		],
		theme_color: "#28d8d8",
		background_color: "#28d8d8",
		display: "standalone",
		start_url: createHref("/"),
	};

	return Response.json(manifest);
}
