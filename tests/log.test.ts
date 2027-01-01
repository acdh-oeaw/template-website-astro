import assert from "node:assert/strict";
import { test } from "node:test";

import { formatRecord } from "../src/lib/log/format-record.ts";

void test("formats errors with their cause as one line", () => {
	const cause = Object.assign(new Error("Connection refused"), {
		code: "ECONNREFUSED",
		password: "secret",
	});
	const error = new TypeError("Failed", { cause });
	const line = formatRecord({ error, fields: { id: 1 }, level: "error", message: "Not sent." });

	assert.ok(!line.includes("\n"));
	assert.ok(!line.includes("secret"));
	assert.partialDeepStrictEqual(JSON.parse(line), {
		id: 1,
		level: "error",
		msg: "Not sent.",
		err: {
			type: "TypeError",
			message: "Failed",
			cause: { type: "Error", message: "Connection refused", code: "ECONNREFUSED" },
		},
	});
});

void test("formats values which are not errors, and circular causes", () => {
	const error = new Error("Circular");
	error.cause = error;

	assert.match(formatRecord({ error, level: "error", message: "" }), /Circular/);
	assert.partialDeepStrictEqual(
		JSON.parse(formatRecord({ error: "text", level: "error", message: "" })),
		{ err: { message: "text" } },
	);
});

void test("removes colors from messages", () => {
	const line = formatRecord({ level: "info", message: "\u{1B}[31mred\u{1B}[39m" });

	assert.partialDeepStrictEqual(JSON.parse(line), { msg: "red" });
});
