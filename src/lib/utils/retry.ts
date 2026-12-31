import { HttpError, log } from "@acdh-oeaw/lib";

interface RetryOptions {
	/** Milliseconds to wait before each retry. */
	delays?: Array<number>;
}

/** Other responses, like 404, are the same when requesting them again. */
function isTemporary(error: unknown): boolean {
	if (error instanceof HttpError) {
		const { status } = error.response;
		return status === 408 || status === 429 || status >= 500;
	}

	return true;
}

/**
 * Retries requests which timed out, could not connect, or had a server error.
 *
 * The `retries` option of `request` cannot do this, because it uses the same request again, which is
 * already aborted after a timeout.
 */
export async function retry<T>(fn: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
	const { delays = [1000, 2000, 4000] } = options;

	for (const delay of delays) {
		try {
			return await fn();
		} catch (error) {
			if (!isTemporary(error)) {
				throw error;
			}

			log.warn(`Request failed, retrying in ${String(delay)}ms.`, String(error));
			await new Promise((resolve) => {
				setTimeout(resolve, delay);
			});
		}
	}

	return fn();
}
