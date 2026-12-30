export type ColorScheme = "system" | "light" | "dark";

const attribute = "data-color-scheme";
const storageKey = "color-scheme";

/**
 * Sets the attribute on `<html>` to the stored color scheme. Without the attribute, styles follow the
 * system preference. Keeps the current color scheme when `localStorage` is not available.
 *
 * Inlined into `colorSchemeScript`, so it must only use its parameters and browser globals.
 */
function applyStoredColorScheme(attribute: string, storageKey: string): void {
	try {
		const value = localStorage.getItem(storageKey);

		if (value === "light" || value === "dark") {
			document.documentElement.setAttribute(attribute, value);
		} else {
			document.documentElement.removeAttribute(attribute);
		}
	} catch {
		/** Access to `localStorage` can be blocked. */
	}
}

/** Runs before first paint, so the page never renders with the wrong color scheme. */
export const colorSchemeScript = `(${String(applyStoredColorScheme)})("${attribute}", "${storageKey}");`;

const listeners = new Set<() => void>();

export function subscribeToColorScheme(listener: () => void): () => void {
	listeners.add(listener);

	return () => {
		listeners.delete(listener);
	};
}

function notify(): void {
	for (const listener of listeners) {
		listener();
	}
}

/** The attribute on `<html>` is the single source of truth. */
export function getColorScheme(): ColorScheme {
	const value = document.documentElement.getAttribute(attribute);

	return value === "light" || value === "dark" ? value : "system";
}

/** Keeps elements with color transitions from animating while the color scheme changes. */
function withoutTransitions(callback: () => void): void {
	const style = document.createElement("style");
	style.textContent = "*, *::before, *::after { transition: none !important; }";
	document.head.append(style);

	callback();

	/** Applies the new color scheme while transitions are still disabled. */
	getComputedStyle(document.documentElement).getPropertyValue("color-scheme");

	requestAnimationFrame(() => {
		style.remove();
	});
}

export function setColorScheme(colorScheme: ColorScheme): void {
	try {
		if (colorScheme === "system") {
			localStorage.removeItem(storageKey);
		} else {
			localStorage.setItem(storageKey, colorScheme);
		}
	} catch {
		/** The choice cannot be stored, but still applies until the page is reloaded. */
	}

	withoutTransitions(() => {
		if (colorScheme === "system") {
			document.documentElement.removeAttribute(attribute);
		} else {
			document.documentElement.setAttribute(attribute, colorScheme);
		}
	});

	notify();
}

/** Must only be called once, because `ClientRouter` keeps `window` and `document` when navigating. */
export function syncColorScheme(): void {
	/** Applies changes from other tabs. */
	window.addEventListener("storage", (event) => {
		/** The key is `null` when the whole storage was cleared. */
		if (event.key === storageKey || event.key === null) {
			withoutTransitions(() => {
				applyStoredColorScheme(attribute, storageKey);
			});
			notify();
		}
	});

	/** `ClientRouter` replaces the attributes of `<html>` with those of the new document. */
	document.addEventListener("astro:before-swap", (event) => {
		const colorScheme = getColorScheme();

		if (colorScheme !== "system") {
			event.newDocument.documentElement.setAttribute(attribute, colorScheme);
		}
	});
}
