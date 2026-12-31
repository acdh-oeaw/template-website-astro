# site search

the header has a [search dialog](../src/components/search.astro), which uses [pagefind](https://pagefind.app).
the index is created after each build by the `postbuild` script, so search does not work in the development
server. there is no search server: browsers download the parts of the index they need.

only prerendered pages are indexed, and only the content of
[`main.astro`](../src/components/main.astro), because it has the `data-pagefind-body` attribute. add
`data-pagefind-ignore` to leave out a page, or a part of it.
