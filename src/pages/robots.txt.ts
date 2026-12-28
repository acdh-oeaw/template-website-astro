import { env } from "@/config/env.config";
import { createFullUrl } from "@/lib/navigation/create-full-url";

/**
 * Crawlers are always allowed, because they would not see the `noindex` directive on pages otherwise.
 *
 * @see {@link https://developers.google.com/search/docs/crawling-indexing/block-indexing}
 */
const lines = ["User-Agent: *", "Allow: /", "", `Host: ${import.meta.env.SITE}`];

if (env.PUBLIC_APP_BOTS === "enabled") {
	lines.push(`Sitemap: ${String(createFullUrl("/sitemap-index.xml"))}`);
}

const robots = lines.join("\n");

export function GET(): Response {
	return new Response(robots, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
