/* oxlint-disable no-restricted-properties */

import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const projectRoot = join(import.meta.dirname, "../..");
const composeFile = "e2e/docker/compose.yaml";

function exec(command: string, args: Array<string>): string {
	return execFileSync(command, args, { cwd: projectRoot, encoding: "utf-8" }).trim();
}

const env = {
	...process.env,
	NODE_VERSION: process.versions.node,
	PNPM_VERSION: exec("pnpm", ["--version"]),
	/** Prints "Version x.y.z". */
	PLAYWRIGHT_VERSION: exec("pnpm", ["exec", "playwright", "--version"]).replace(/^Version /, ""),
	DOCKER_UID: String(process.getuid?.() ?? 1000),
	DOCKER_GID: String(process.getgid?.() ?? 1000),
};

/** Directories which don't exist would be created by docker, and owned by root. */
for (const directory of [
	"e2e/snapshots",
	"node_modules/.astro/assets",
	"node_modules/.astro/fonts",
	"playwright-report",
	"test-results",
]) {
	mkdirSync(join(projectRoot, directory), { recursive: true });
}

function compose(args: Array<string>): number {
	const { error, status } = spawnSync("docker", ["compose", "--file", composeFile, ...args], {
		cwd: projectRoot,
		env,
		stdio: "inherit",
	});

	if (error != null) {
		throw error;
	}

	return status ?? 1;
}

try {
	process.exitCode = compose(["run", "--build", "--rm", "e2e", ...process.argv.slice(2)]);
} finally {
	/** Stops other services, and removes the network. */
	compose(["down", "--volumes"]);
}
