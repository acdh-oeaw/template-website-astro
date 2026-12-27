declare global {
	interface Window {
		_paq?: Array<unknown>;
	}
}

export function createAnalyticsScript(baseUrl: string, id: number): void {
	const _paq = (window._paq = window._paq ?? []);
	_paq.push(["disableCookies"]);
	_paq.push(["enableHeartBeatTimer"]);
	const u = baseUrl;
	_paq.push(["setTrackerUrl", `${u}matomo.php`]);
	_paq.push(["setSiteId", id]);
	const d = document,
		g = d.createElement("script"),
		s = d.getElementsByTagName("script")[0];
	g.async = true;
	g.src = `${u}matomo.js`;
	s?.parentNode?.insertBefore(g, s);
}

let previousUrl: string | null = null;

/**
 * Matomo only reads the document title and referrer once, when the tracker is created, so they must be
 * set explicitly after client-side navigation.
 *
 * @see {@link https://developer.matomo.org/guides/spa-tracking}
 */
export function trackPageView(url: URL, title: string, locale: string): void {
	const currentUrl = new URL(url);
	currentUrl.hash = "";

	/** For the initial page view, matomo uses `document.referrer`. */
	if (previousUrl != null) {
		window._paq?.push(["setReferrerUrl", previousUrl]);
	}
	/** @see https://developer.matomo.org/guides/tracking-javascript-guide#custom-variables */
	window._paq?.push(["setCustomVariable", 1, "Locale", locale, "page"]);
	window._paq?.push(["setCustomUrl", currentUrl.href]);
	window._paq?.push(["setDocumentTitle", title]);
	window._paq?.push(["trackPageView"]);
	window._paq?.push(["enableLinkTracking"]);

	previousUrl = currentUrl.href;
}

export function initAnalytics(): void {
	function onPageLoad() {
		const url = new URL(window.location.href);
		trackPageView(url, document.title, document.documentElement.lang);
	}

	/** Track page views with `ClientRouter` from `astro:transitions`. */
	document.addEventListener("astro:page-load", onPageLoad);
}
