/**
 * Only downloaded by browsers without support for css anchor positioning. Can be removed when the
 * browser targets in `astro.config.ts` are at least firefox 147 and safari 26.
 *
 * The polyfill runs once when the page is loaded, so anchors must be part of the initial html. It has
 * no support for implicit anchors, so set `anchor-name` and `position-anchor`, and use `anchor()`
 * instead of `position-area`, which adds a wrapper element.
 *
 * @see {@link https://github.com/oddbird/css-anchor-positioning#limitations}
 */
if (!("anchorName" in document.documentElement.style)) {
	void import("@oddbird/css-anchor-positioning");
}
