/**
 * Removes originals of images in the media library from the build output, which astro keeps in case pages which are
 * rendered on request need them. These use images in `/media/` instead, see `src/components/content/media-image.astro`.
 *
 * Only run this in the docker build, after `astro build`.
 */

import { createHash } from "node:crypto";
import { readdir, readFile, rm } from "node:fs/promises";
import { basename, extname, join } from "node:path";

const clientFolder = join("dist", "client");
const assetsFolder = join(clientFolder, "_astro");

const textExtensions = new Set([".css", ".html", ".js", ".json", ".webmanifest", ".xml"]);

async function getFiles(folder: string): Promise<Array<string>> {
	const entries = await readdir(folder, { recursive: true, withFileTypes: true });

	return entries
		.filter((entry) => {
			return entry.isFile();
		})
		.map((entry) => {
			return join(entry.parentPath, entry.name);
		});
}

async function getHash(path: string): Promise<string> {
	return createHash("sha256")
		.update(await readFile(path))
		.digest("hex");
}

const originals = new Set<string>();

for (const path of await getFiles(join("content", "media"))) {
	originals.add(await getHash(path));
}

/** Pages which are rendered on request can import the same image from `src/`. */
for (const path of await getFiles("src")) {
	originals.delete(await getHash(path));
}

const unused = new Map<string, string>();

for (const path of await getFiles(assetsFolder)) {
	if (originals.has(await getHash(path))) {
		unused.set(basename(path), path);
	}
}

for (const path of await getFiles(clientFolder)) {
	if (textExtensions.has(extname(path))) {
		const text = await readFile(path, "utf-8");

		for (const name of unused.keys()) {
			if (text.includes(name)) {
				unused.delete(name);
			}
		}
	}
}

for (const path of unused.values()) {
	await rm(path);
}

console.log(`Removed ${String(unused.size)} originals of images.`);
