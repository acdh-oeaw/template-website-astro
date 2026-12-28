import { env } from "@/config/env.config";
import { expect, test } from "~/e2e/lib/test";

test.describe("sitemap", () => {
	test("should serve a sitemap.xml", async ({ request }) => {
		const response = await request.get("/sitemap-index.xml");
		const body = await response.text();

		/** The port can be configured. */
		const sitemap = body.replaceAll(env.PUBLIC_APP_BASE_URL, "http://localhost:3000");

		expect(sitemap).toMatchSnapshot("sitemap-index.xml");
	});
});
