import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { features } from "../config/built-in-features.ts";

const projectRoot = join(import.meta.dirname, "..");

const packageJson = JSON.parse(readFileSync(join(projectRoot, "package.json"), "utf-8")) as {
	dependencies: Record<string, string>;
	devDependencies: Record<string, string>;
};
const installed = new Set([
	...Object.keys(packageJson.dependencies),
	...Object.keys(packageJson.devDependencies),
]);

const envConfig = readFileSync(join(projectRoot, "src/config/env.config.ts"), "utf-8");

for (const [name, feature] of Object.entries(features)) {
	void test(`feature "${name}" only lists what exists`, () => {
		assert.deepEqual(
			{
				paths: feature.paths.filter((path) => {
					return !existsSync(join(projectRoot, path));
				}),
				dependencies: feature.dependencies.filter((dependency) => {
					return !installed.has(dependency);
				}),
				variables: feature.variables.filter((variable) => {
					return !envConfig.includes(`${variable}:`);
				}),
			},
			{ paths: [], dependencies: [], variables: [] },
		);
	});
}
