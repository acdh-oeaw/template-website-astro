/* oxlint-disable no-restricted-properties */

import { addTrailingSlash, removeTrailingSlash } from "@acdh-oeaw/lib";
import { createEnv, ValidationError } from "@acdh-oeaw/validate-env/astro";
import * as v from "valibot";

/**
 * Public variables are inlined at build time, so each one must be accessed by its full name, and must
 * be added here as well when extending the schema below. Private variables are read at runtime.
 *
 * Do not use the env object itself, or optional chaining on it, because `astro` inlines the whole
 * object in that case.
 */
function getEnvironment(): Record<string, unknown> {
	try {
		const publicEnvironment: Record<string, unknown> = {
			PUBLIC_APP_BASE_PATH: import.meta.env.PUBLIC_APP_BASE_PATH,
			PUBLIC_APP_BASE_URL: import.meta.env.PUBLIC_APP_BASE_URL,
			PUBLIC_APP_BOTS: import.meta.env.PUBLIC_APP_BOTS,
			PUBLIC_APP_GOOGLE_SITE_VERIFICATION: import.meta.env.PUBLIC_APP_GOOGLE_SITE_VERIFICATION,
			PUBLIC_APP_IMPRINT_CUSTOM_CONFIG: import.meta.env.PUBLIC_APP_IMPRINT_CUSTOM_CONFIG,
			PUBLIC_APP_IMPRINT_SERVICE_BASE_URL: import.meta.env.PUBLIC_APP_IMPRINT_SERVICE_BASE_URL,
			PUBLIC_APP_MATOMO_BASE_URL: import.meta.env.PUBLIC_APP_MATOMO_BASE_URL,
			PUBLIC_APP_MATOMO_ID: import.meta.env.PUBLIC_APP_MATOMO_ID,
			PUBLIC_APP_SERVICE_ID: import.meta.env.PUBLIC_APP_SERVICE_ID,
			PUBLIC_KEYSTATIC_GITHUB_APP_SLUG: import.meta.env.PUBLIC_KEYSTATIC_GITHUB_APP_SLUG,
			PUBLIC_KEYSTATIC_GITHUB_REPO_NAME: import.meta.env.PUBLIC_KEYSTATIC_GITHUB_REPO_NAME,
			PUBLIC_KEYSTATIC_GITHUB_REPO_OWNER: import.meta.env.PUBLIC_KEYSTATIC_GITHUB_REPO_OWNER,
			PUBLIC_KEYSTATIC_MODE: import.meta.env.PUBLIC_KEYSTATIC_MODE,
		};

		return import.meta.env.SSR ? { ...process.env, ...publicEnvironment } : publicEnvironment;
	} catch {
		/** Scripts and e2e tests don't run in `vite`, so there is no env object on `import.meta`. */
		return { ...process.env };
	}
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
				EMAIL_ADDRESS: v.pipe(v.string(), v.email()),
				EMAIL_SERVICE_API_BASE_URL: v.optional(v.pipe(v.string(), v.url())),
				EMAIL_SMTP_PASSWORD: v.optional(v.pipe(v.string(), v.nonEmpty())),
				EMAIL_SMTP_PORT: v.pipe(
					v.string(),
					v.transform(Number),
					v.number(),
					v.integer(),
					v.minValue(1),
				),
				EMAIL_SMTP_SERVER: v.pipe(v.string(), v.nonEmpty()),
				EMAIL_SMTP_USERNAME: v.optional(v.pipe(v.string(), v.nonEmpty())),
				KEYSTATIC_GITHUB_CLIENT_ID: v.optional(v.pipe(v.string(), v.nonEmpty())),
				KEYSTATIC_GITHUB_CLIENT_SECRET: v.optional(v.pipe(v.string(), v.nonEmpty())),
				KEYSTATIC_SECRET: v.optional(v.pipe(v.string(), v.nonEmpty())),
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
				PUBLIC_KEYSTATIC_GITHUB_APP_SLUG: v.optional(v.pipe(v.string(), v.nonEmpty())),
				PUBLIC_KEYSTATIC_GITHUB_REPO_NAME: v.optional(v.pipe(v.string(), v.nonEmpty())),
				PUBLIC_KEYSTATIC_GITHUB_REPO_OWNER: v.optional(v.pipe(v.string(), v.nonEmpty())),
				PUBLIC_KEYSTATIC_MODE: v.optional(v.picklist(["github", "local"]), "local"),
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
