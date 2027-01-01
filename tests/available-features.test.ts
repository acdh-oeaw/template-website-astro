/* oxlint-disable no-restricted-properties */

import assert from "node:assert/strict";
import { existsSync, globSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import * as v from "valibot";

import {
	featureSchema,
	getPackageName,
	getPatchedPaths,
	isExcluded,
	type PackageJson,
	templateSchema,
} from "../scripts/features/feature.ts";
import { render } from "../scripts/features/render.ts";

const root = join(import.meta.dirname, "..");

function read(path: string): string {
	return readFileSync(join(root, path), "utf-8");
}

/** Apps don't maintain the features which they can add. */
const isTemplate = process.env.GITHUB_REPOSITORY === "acdh-oeaw/template-website-astro";
const skip = isTemplate ? false : "only runs in ci of the template";
const names = isTemplate ? readdirSync(join(root, "features")).toSorted() : [];
const { features: added } = v.parse(templateSchema, JSON.parse(read("config/template.json")));

void test("ci runs without features, and with each one", { skip }, () => {
	const workflow = read(".github/workflows/validate.yaml");
	const matrix = /^\s+feature: .*&& '(?<names>\[.*?\])'/m.exec(workflow)?.groups?.names ?? "[]";

	assert.deepEqual(JSON.parse(matrix), ["none", ...names]);
});

function readConflicts(name: string): Array<string> {
	return v.parse(featureSchema, JSON.parse(read(`features/${name}/feature.json`))).conflicts;
}

void test("all features can be added together, except for those with conflicts", { skip }, () => {
	/** In ci, one was already added. */
	if (added.length > 0) {
		return;
	}

	for (const name of names) {
		const combined = [name];

		for (const other of names) {
			const conflicts = readConflicts(other);

			if (
				!combined.includes(other) &&
				!combined.some((added) => {
					return conflicts.includes(added);
				})
			) {
				combined.push(other);
			}
		}

		assert.match(render("HEAD", combined), /^[0-9a-f]{40}$/);
	}
});

void test("conflicts are listed by both features", { skip }, () => {
	for (const name of names) {
		for (const other of readConflicts(name)) {
			assert.ok(names.includes(other), `${name} conflicts with ${other}, which does not exist`);
			assert.ok(readConflicts(other).includes(name), `${other} does not list ${name}`);
		}
	}
});

for (const name of names.filter((other) => {
	return !added.includes(other);
})) {
	void test(`${name} has a valid feature.json, with what is not in the template yet`, () => {
		const feature = v.parse(featureSchema, JSON.parse(read(`features/${name}/feature.json`)));
		const packageJson = JSON.parse(read("package.json")) as PackageJson;
		const installed = { ...packageJson.dependencies, ...packageJson.devDependencies };

		assert.deepEqual(
			feature.dependencies.concat(feature.devDependencies).filter((dependency) => {
				return Object.hasOwn(installed, getPackageName(dependency));
			}),
			[],
		);
		assert.deepEqual(
			Object.keys(feature.scripts).filter((script) => {
				return Object.hasOwn(packageJson.scripts, script);
			}),
			[],
		);
		assert.deepEqual(
			Object.keys(feature.messages).map((locale) => {
				return `${locale}.json`;
			}),
			globSync("*.json", { cwd: join(root, "messages") }).toSorted(),
		);
	});

	void test(`${name} only patches files which exist, and are not excluded`, () => {
		const path = `features/${name}/changes.patch`;
		const paths = existsSync(join(root, path)) ? getPatchedPaths(read(path)) : [];

		assert.deepEqual(
			paths.filter((patched) => {
				return isExcluded(patched) || !existsSync(join(root, patched));
			}),
			[],
		);
	});
}
