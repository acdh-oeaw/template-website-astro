# site search

the header links to the [search page](../src/pages/%5Blocale%5D/search.astro), which uses
[pagefind](https://pagefind.app). there is no search server: browsers download the parts of the index they need.
the index is created after each build by the `postbuild` script, so search does not work in the development
server. to try it, run `pnpm run build` and `pnpm run start`.

the search term and the page of results are in the url, like `/en/search/?q=imprint&page=2`, so people can link to
results. [`search-results.astro`](../src/components/search-results.astro) reads them, and shows the results, with
the [api of pagefind](https://pagefind.app/docs/api/). it needs javascript.

only prerendered pages are indexed, and only the content of [`main.astro`](../src/components/main.astro), which also
has a list of pages to leave out. to leave out a part of a page, add `data-pagefind-ignore`.

pagefind searches pages. to search records, like those of a database, with many filters, a search server like
[typesense](https://typesense.org) is a better fit.
