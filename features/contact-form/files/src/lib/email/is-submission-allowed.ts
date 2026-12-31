import { env } from "@/config/env.config";
import { createRateLimiter, getAddressKey, getForwardedAddress } from "@/lib/email/rate-limit";

const rateLimiter = createRateLimiter({ limit: 5, windowMs: 60 * 60 * 1000 });

/**
 * Only limits messages when the number of proxies is set, because by default the ingress does not
 * forward the addresses of clients, so everyone would share the same limit.
 */
export function isSubmissionAllowed(request: Request): boolean {
	const trustedProxyCount = env.CONTACT_FORM_TRUSTED_PROXY_COUNT;

	if (trustedProxyCount === 0) {
		return true;
	}

	const address = getForwardedAddress(request.headers.get("x-forwarded-for"), trustedProxyCount);

	/**
	 * Don't use `Astro.clientAddress` instead. It is either the address of a proxy, so everyone would
	 * share the same limit, or the first one in `x-forwarded-for`, which clients can choose.
	 */
	if (address == null) {
		throw new Error(
			"No client address in `x-forwarded-for`, check `CONTACT_FORM_TRUSTED_PROXY_COUNT`.",
		);
	}

	return rateLimiter.consume(getAddressKey(address));
}
