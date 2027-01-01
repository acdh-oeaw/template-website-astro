# search with typesense

the [search page](../src/pages/%5Blocale%5D/search.astro) finds records in [typesense](https://typesense.org),
with filters and a range of years. it is a starting point, with sample records.

the search runs in the browser, so that it also works for static websites. search term, filters and page are in
the url, so people can link to results. all requests use
[`@acdh-oeaw/typesense-lib`](https://github.com/acdh-oeaw/typesense-lib/tree/main/packages/typesense-lib), whose
readme describes other options.

## local development

start typesense, and index the records:

```bash
pnpm run dev:services:search:up
pnpm run search:index
```

the variables are in `.env.local.example`. the end-to-end tests index their own records, in
[`e2e/lib/index-records.ts`](../e2e/lib/index-records.ts), and need typesense as well when they run without docker.

## change the records

1. [`collection.ts`](../src/lib/search/collection.ts) defines the fields of a record, and which are indexed.
2. [`index-records.ts`](../scripts/search/index-records.ts) indexes all records into a new collection, and then
   switches to it, so the search keeps working. runs must not overlap.
3. [`search-params.ts`](../src/lib/search/search-params.ts) lists the filters, whose labels are in
   `SearchPage.facets` of the messages, and [`search-records.ts`](../src/lib/search/search-records.ts) applies them.
   a filter has `mode: "or"`, or `"and"` to only find records with all selected values.
4. [`search-records.astro`](../src/components/search-records.astro) shows the results. link each to its page.

filters show their 50 most frequent values.

the website and the collection don't change at the same time. when adding a field, index it before deploying
code which needs it. when removing one, deploy first.

## environment variables

| environment variable            | required | description                                 |
| ------------------------------- | -------- | ------------------------------------------- |
| PUBLIC_TYPESENSE_COLLECTION     | true     | name of the collection, e.g. the repository |
| PUBLIC_TYPESENSE_SEARCH_API_KEY | true     | can only search, because it is public       |
| PUBLIC_TYPESENSE_URL            | true     |                                             |
| TYPESENSE_INDEX_API_KEY         | false    | only for `pnpm run search:index`            |

set the public variables as github variables. they are needed when the website is built.

## deployments

websites share a typesense server, so each environment needs its own collection, and two keys which are limited
to it. ask an administrator of the server for:

- a key to search, with only the action `documents:search`, for the collection. everyone can read it, and all
  records in the collection, so don't index anything which is not public.
- a key to index, with the actions `collections:list`, `collections:create`, `collections:delete`,
  `documents:import`, `documents:create` and `aliases:upsert`, for the collections `my-website(_[0-9]+)?`. it can
  also switch the search of other websites to another collection, so keep it as safe as an admin key.

the server must allow requests from other websites, with `enable-cors`.

deployments don't index records. run `pnpm run search:index` with `PUBLIC_TYPESENSE_URL`,
`PUBLIC_TYPESENSE_COLLECTION` and `TYPESENSE_INDEX_API_KEY` when the data changes, for example in a scheduled
github workflow. only the key to index must be a secret.
