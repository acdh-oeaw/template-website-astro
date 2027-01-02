import { onRequest as cmsMiddleware } from "@acdh-oeaw/cms/astro/middleware";
import { defineMiddleware, sequence } from "astro:middleware";

import { isCmsEnabled } from "@/cms/is-cms-enabled";
import { env } from "@/config/env.config";
import { defaultLocale, type IntlLocale } from "@/lib/i18n/locales";
import { prefixToLocale } from "@/lib/i18n/routing";
import { logger } from "@/lib/log/logger";
import { normalizeBasePath } from "@/lib/navigation/prefix-href";

declare global {
	namespace App {
		interface Locals {
			locale: IntlLocale;
		}
	}
}

function isValidPrefix(prefix: string): prefix is keyof typeof prefixToLocale {
	return Object.hasOwn(prefixToLocale, prefix);
}

const appMiddleware = defineMiddleware(async (context, next) => {
	const prefix = context.params.locale;

	if (prefix != null && isValidPrefix(prefix)) {
		context.locals.locale = prefixToLocale[prefix];
	} else if (context.routePattern === "/404") {
		const basePath = normalizeBasePath(env.PUBLIC_APP_BASE_PATH);
		const _prefix = context.url.pathname.slice(basePath.length).split("/", 2).at(1);

		// oxlint-disable-next-line unicorn/prefer-ternary
		if (_prefix != null && isValidPrefix(_prefix)) {
			context.locals.locale = prefixToLocale[_prefix];
		} else {
			context.locals.locale = defaultLocale;
		}
	} else {
		context.locals.locale = defaultLocale;
	}

	if (context.isPrerendered) {
		return next();
	}

	try {
		return await next();
	} catch (error) {
		/** Astro only logs the stack, without the cause, and without the request. */
		logger.error("Request failed.", error, {
			method: context.request.method,
			path: context.url.pathname,
		});
		throw error;
	}
});

/** Only for signed-in editors. Files in `/media/` are public. */
const cmsPaths = ["/admin", "/api/cms", "/api/webhooks", "/preview"];

const contentMiddleware = defineMiddleware((context, next) => {
	const { pathname } = context.url;

	/** Health checks should not depend on the configuration of the cms. */
	if (pathname.startsWith("/api/health/")) {
		return next();
	}

	if (
		!isCmsEnabled &&
		(context.url.searchParams.has("preview") ||
			cmsPaths.some((path) => {
				return pathname === path || pathname.startsWith(`${path}/`);
			}))
	) {
		return new Response(null, { status: 404 });
	}

	return cmsMiddleware(context, next);
});

export const onRequest = sequence(appMiddleware, contentMiddleware);
