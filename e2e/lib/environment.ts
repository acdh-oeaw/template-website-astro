/* oxlint-disable no-restricted-properties */

import { existsSync } from "node:fs";
import { join } from "node:path";

import { isNonEmptyString } from "@acdh-oeaw/lib";

/**
 * Reading `.env` files here instead of using `node --env-file` so environment variables are
 * available to the vs code plugin as well. Variables which are already set are not overwritten.
 */
for (const envFilePath of [".env.test.local", ".env.local", ".env.test", ".env"]) {
	const path = join(import.meta.dirname, "../..", envFilePath);

	if (existsSync(path)) {
		process.loadEnvFile(path);
	}
}

const remoteBaseUrl = process.env.PLAYWRIGHT_TEST_APP_BASE_URL;

/** Run tests against an existing deployment, instead of a local build. */
export const isRemote = isNonEmptyString(remoteBaseUrl);

export const port = Number(process.env.PORT) || 3000;
export const matomoPort = port + 1;

export const baseUrl = isRemote ? remoteBaseUrl : `http://localhost:${String(port)}`;
export const matomoBaseUrl = `http://localhost:${String(matomoPort)}`;

/** Test workers and web servers inherit these, so the build and the tests use the same settings. */
if (!isRemote) {
	Object.assign(process.env, {
		PUBLIC_APP_BASE_URL: baseUrl,
		PUBLIC_APP_GOOGLE_SITE_VERIFICATION: "e2e-google-site-verification",
		PUBLIC_APP_MATOMO_BASE_URL: matomoBaseUrl,
		PUBLIC_APP_MATOMO_ID: "1",
	});
}
