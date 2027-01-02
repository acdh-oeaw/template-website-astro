/* oxlint-disable no-restricted-properties */

import { addTrailingSlash, removeTrailingSlash } from "@acdh-oeaw/lib";
import { createEnv, ValidationError } from "@acdh-oeaw/validate-env/astro";
import * as v from "valibot";

/**
 * Public variables are inlined at build time by `astro.config.ts`, and private variables are read from
 * `process.env` at runtime.
 *
 * Do not use the env object which `vite` provides on `import.meta` in this file: `astro` inlines the
 * values of private variables as well, and even mentioning it in a comment is enough to trigger that.
 */
function getEnvironment(): Record<string, unknown> {
	/** Scripts and e2e tests don't run in `vite`, so public variables are not inlined. */
	const publicEnv = typeof __PUBLIC_ENV__ === "undefined" ? {} : __PUBLIC_ENV__;
	const isServer = typeof document === "undefined";

	return isServer ? { ...process.env, ...publicEnv } : { ...publicEnv };
}

const environment = getEnvironment();

function validate<TSchema extends v.GenericSchema>(
	schema: TSchema,
	environment: unknown,
): v.InferOutput<TSchema> {
	const result = v.safeParse(schema, environment);

	if (!result.success) {
		const error = new ValidationError(
			`Invalid or missing environment variables.\n${v.summarize(result.issues)}`,
		);
		delete error.stack;
		throw error;
	}

	return result.output;
}

export const env = createEnv({
	schemas: {
		system(environment) {
			const schema = v.object({
				NODE_ENV: v.optional(v.picklist(["development", "production", "test"]), "production"),
			});

			return validate(schema, environment);
		},
		private(environment) {
			const schema = v.object({
				CI: v.optional(v.pipe(v.unknown(), v.transform(Boolean), v.boolean())),
				CMS_GITHUB_APP_ID: v.optional(v.pipe(v.string(), v.nonEmpty())),
				CMS_GITHUB_APP_INSTALLATION_ID: v.optional(v.pipe(v.string(), v.nonEmpty())),
				CMS_GITHUB_APP_PRIVATE_KEY: v.optional(v.pipe(v.string(), v.nonEmpty())),
				CMS_GITHUB_CLIENT_ID: v.optional(v.pipe(v.string(), v.nonEmpty())),
				CMS_GITHUB_CLIENT_SECRET: v.optional(v.pipe(v.string(), v.nonEmpty())),
				CMS_GITHUB_REPOSITORY: v.optional(v.pipe(v.string(), v.regex(/^[^/]+\/[^/]+$/))),
				CMS_MODE: v.optional(v.picklist(["github", "local"]), "local"),
				CMS_SESSION_SECRET: v.optional(v.pipe(v.string(), v.minLength(32))),
			});

			return validate(schema, environment);
		},
		public(environment) {
			const schema = v.object({
				PUBLIC_APP_BASE_PATH: v.optional(v.pipe(v.string(), v.nonEmpty())),
				PUBLIC_APP_BASE_URL: v.pipe(v.string(), v.url(), v.transform(removeTrailingSlash)),
				PUBLIC_APP_BOTS: v.optional(v.picklist(["disabled", "enabled"]), "disabled"),
				PUBLIC_APP_GOOGLE_SITE_VERIFICATION: v.optional(v.pipe(v.string(), v.nonEmpty())),
				PUBLIC_APP_IMPRINT_CUSTOM_CONFIG: v.optional(
					v.picklist(["disabled", "enabled"]),
					"enabled",
				),
				PUBLIC_APP_IMPRINT_SERVICE_BASE_URL: v.pipe(
					v.string(),
					v.url(),
					v.transform(removeTrailingSlash),
				),
				PUBLIC_APP_MATOMO_BASE_URL: v.optional(
					v.pipe(v.string(), v.url(), v.transform(addTrailingSlash)),
				),
				PUBLIC_APP_MATOMO_ID: v.optional(
					v.pipe(v.string(), v.transform(Number), v.number(), v.integer(), v.minValue(1)),
				),
				PUBLIC_APP_SERVICE_ID: v.pipe(
					v.string(),
					v.transform(Number),
					v.number(),
					v.integer(),
					v.minValue(1),
				),
			});

			return validate(schema, environment);
		},
	},
	environment,
	validation: v.parse(
		v.optional(v.picklist(["disabled", "enabled", "public"]), "enabled"),
		environment.ENV_VALIDATION,
	),
});
