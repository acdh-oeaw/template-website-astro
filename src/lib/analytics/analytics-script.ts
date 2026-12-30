declare global {
	interface Window {
		_paq?: Array<unknown>;
	}
}

/**
 * Inlined into the document with `String()`, so it must only use its parameters and browser globals.
 */
export function createAnalyticsScript(baseUrl: string, id: number): void {
	const _paq = (window._paq = window._paq ?? []);
	_paq.push(["disableCookies"]);
	_paq.push(["enableHeartBeatTimer"]);
	_paq.push(["discardHashTag", true]);
	/** @see https://developer.matomo.org/guides/tracking-javascript-guide#custom-variables */
	_paq.push(["setCustomVariable", 1, "Locale", document.documentElement.lang, "page"]);
	_paq.push(["trackPageView"]);
	/** Track outlinks and downloads. */
	_paq.push(["enableLinkTracking"]);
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
