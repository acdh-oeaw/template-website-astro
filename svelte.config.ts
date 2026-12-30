import { vitePreprocess } from "@astrojs/svelte";
import type { SvelteConfig } from "@sveltejs/vite-plugin-svelte";

const config = {
	/** Lightning css breaks `:global` blocks. It still processes the styles which svelte generates. */
	preprocess: vitePreprocess({ style: false }),
} satisfies SvelteConfig;

export default config;
