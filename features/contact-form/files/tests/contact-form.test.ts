import assert from "node:assert/strict";
import { mock, test } from "node:test";

import {
	createRateLimiter,
	getAddressKey,
	getForwardedAddress,
} from "../src/lib/email/rate-limit.ts";

void test("limits requests per key until the window ends", () => {
	mock.timers.enable({ apis: ["Date"] });

	try {
		const limiter = createRateLimiter({ limit: 2, windowMs: 1000 });

		assert.equal(limiter.consume("a"), true);
		assert.equal(limiter.consume("a"), true);
		assert.equal(limiter.consume("a"), false);
		assert.equal(limiter.consume("b"), true);

		mock.timers.tick(1000);
		assert.equal(limiter.consume("a"), true);
	} finally {
		mock.timers.reset();
	}
});

void test("only uses addresses which a trusted proxy added", () => {
	const forwardedFor = "192.0.2.1, 198.51.100.1, 203.0.113.1";

	assert.equal(getForwardedAddress(forwardedFor, 1), "203.0.113.1");
	assert.equal(getForwardedAddress(forwardedFor, 2), "198.51.100.1");
	assert.equal(getForwardedAddress("203.0.113.1", 2), undefined);
	assert.equal(getForwardedAddress("", 1), undefined);
	assert.equal(getForwardedAddress(null, 1), undefined);
});

void test("uses the same key for all addresses in an ipv6 network", () => {
	assert.equal(getAddressKey("203.0.113.1"), "203.0.113.1");
	assert.equal(getAddressKey("::ffff:203.0.113.1"), "203.0.113.1");
	assert.equal(getAddressKey("2001:0DB8:1:2:3:4:5:6"), "2001:db8:1:2");
	assert.equal(getAddressKey("2001:db8:1:2::1"), "2001:db8:1:2");
	assert.equal(getAddressKey("2001:db8::1"), "2001:db8:0:0");
	assert.equal(getAddressKey("::1"), "0:0:0:0");
});
