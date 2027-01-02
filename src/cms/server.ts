import { createCms } from "@acdh-oeaw/cms";
import {
	type AuthOptions,
	createAllowAllAuthorizer,
	createCachedAuthorizer,
	createGitHubRepositoryAuthorizer,
} from "@acdh-oeaw/cms/auth";
import { createDevelopmentAuthProvider } from "@acdh-oeaw/cms/auth/development";
import { createGitHubAuthProvider } from "@acdh-oeaw/cms/auth/github";
import { createGitHubActionsDeployments } from "@acdh-oeaw/cms/deployments/github";
import { createFilesystemStorage } from "@acdh-oeaw/cms/storage/filesystem";
import {
	createAppTokenProvider,
	createGitHubClient,
	createGitHubStorage,
} from "@acdh-oeaw/cms/storage/github";

import { config } from "@/cms/config";
import { env } from "@/config/env.config";
import { logger } from "@/lib/log/logger";

/**
 * Used by the server, and by the build. The docker image is built in local mode, i.e. with the content of the commit which
 * is deployed, so it needs no secrets. Github mode is only configured at runtime.
 */

function required(name: keyof typeof env): string {
	const value = env[name];

	if (typeof value !== "string") {
		throw new TypeError(
			`Environment variable \`${name}\` is required when \`CMS_MODE\` is "github".`,
		);
	}

	return value;
}

const client =
	env.CMS_MODE === "github"
		? createGitHubClient({
				repository: required("CMS_GITHUB_REPOSITORY"),
				auth: createAppTokenProvider({
					appId: required("CMS_GITHUB_APP_ID"),
					installationId: required("CMS_GITHUB_APP_INSTALLATION_ID"),
					privateKey: required("CMS_GITHUB_APP_PRIVATE_KEY"),
				}),
			})
		: undefined;

function createAuth(): AuthOptions {
	if (client == null) {
		/** Refused outside of the dev server by the cms itself as well. */
		return {
			provider: createDevelopmentAuthProvider(),
			authorizer: createAllowAllAuthorizer(),
			secret: "development-only-session-secret-not-for-production",
		};
	}

	return {
		provider: createGitHubAuthProvider({
			clientId: required("CMS_GITHUB_CLIENT_ID"),
			clientSecret: required("CMS_GITHUB_CLIENT_SECRET"),
		}),
		/** Everyone with write access to the repository can save drafts, and maintainers can publish. */
		authorizer: createCachedAuthorizer(createGitHubRepositoryAuthorizer(client), {
			ttl: 5 * 60 * 1000,
		}),
		secret: required("CMS_SESSION_SECRET"),
	};
}

export const cms = createCms({
	config,
	baseUrl: env.PUBLIC_APP_BASE_URL,
	storage:
		client != null
			? createGitHubStorage({ client })
			: createFilesystemStorage({ root: process.cwd() }),
	auth: createAuth,
	/** Pages are prerendered, so the editor shows when published changes are deployed. The workflow calls `build-deploy.yaml`. */
	deployments:
		client != null
			? createGitHubActionsDeployments({ client, workflow: "validate.yaml" })
			: undefined,
	logger: {
		error(message, error) {
			logger.error(message, error);
		},
		warn(message, error) {
			logger.warn(message, { error: String(error) });
		},
	},
});
