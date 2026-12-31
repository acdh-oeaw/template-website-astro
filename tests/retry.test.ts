import assert from "node:assert/strict";
import { test } from "node:test";

import { HttpError, request } from "@acdh-oeaw/lib";

import { retry } from "../src/lib/utils/retry.ts";

const delays = [0, 0];

/** Uses the next response for each request, and does not respond when there is `null`. */
function createService(responses: Array<Response | null>) {
	const requests: Array<Request> = [];

	function fetch(input: RequestInfo | URL): Promise<Response> {
		const { signal } = input as Request;
		const response = responses[requests.length];
		requests.push(input as Request);

		if (response != null) {
			return Promise.resolve(response);
		}

		return new Promise((_resolve, reject) => {
			signal.addEventListener("abort", () => {
				reject(signal.reason as Error);
			});
		});
	}

	function send(): Promise<string> {
		return request("http://localhost/", {
			fetch,
			responseType: "text",
			retries: {
				shouldRetry() {
					return false;
				},
			},
			timeout: 10,
		});
	}

	return { requests, send };
}

void test("retries after timeouts and server errors", async () => {
	const service = createService([
		null,
		new Response(null, { status: 503 }),
		new Response("imprint"),
	]);

	assert.equal(await retry(service.send, { delays }), "imprint");
	assert.equal(service.requests.length, 3);
});

void test("throws the last error when all retries fail", async () => {
	const service = createService([null, null, null, new Response("imprint")]);

	await assert.rejects(retry(service.send, { delays }), { name: "TimeoutError" });
	assert.equal(service.requests.length, 3);
});

void test("does not retry when the response would be the same", async () => {
	const service = createService([new Response(null, { status: 404 }), new Response("imprint")]);

	await assert.rejects(retry(service.send, { delays }), HttpError);
	assert.equal(service.requests.length, 1);
});
