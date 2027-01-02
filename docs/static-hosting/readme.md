# static hosting

by default, the website is deployed as a node.js server, which serves pre-rendered pages, and renders
the contact form, the cms and the root redirect on request. a website which needs none of these on the
server can be deployed as static files, either with [caddy](https://caddyserver.com/) in the acdh cluster, or with
github pages.

a static website has these limitations:

- no contact form. remove it first, with the
  [`template-features` skill](../../.claude/skills/template-features/SKILL.md).
- the cms is only available in the development server. run `pnpm run dev`, and commit the changes in
  `content/`. there are no previews.
- the cms does not support `PUBLIC_APP_BASE_PATH` yet, so github pages needs a custom domain.
- the not-found page is always in the default language.
- with github pages, the root page always redirects to the default language, and http headers cannot
  be configured.

## generate a static build

- remove `adapter` and `security` from `astro.config.ts`, and uninstall `@astrojs/node`.
- in `astro.config.ts`, add `static: true` to the options of `cms`.
- remove `src/pages/preview/`, and `previewPath` from `src/cms/config.ts`. remove the `CMS_*` variables, and in
  `src/cms/server.ts`, everything which is only needed in "github" mode.
- remove `scripts/prune-assets.ts`. astro only keeps the originals of images when there is a server.
- remove `src/pages/api/`, which only has the health checks at this point.
- remove `export const prerender = false` from `src/pages/404.astro`.
- replace `src/pages/index.astro` with a redirect to the default language, and uninstall
  `@formatjs/intl-localematcher`, `negotiator` and `@types/negotiator`:

  ```astro
  ---
  import { defaultLocale } from "@/lib/i18n/locales";
  import { createHref } from "@/lib/navigation/create-href";

  // oxlint-disable-next-line unicorn/prefer-module
  return Astro.redirect(createHref("/", defaultLocale), 307);
  ---
  ```

- when the website has the `site-search` feature, change `./dist/client/` to `./dist/` in the
  `generate:search-index` script in `package.json`.
- in `e2e/tests/i18n.test.ts`, remove the test for redirecting to a supported locale, and the one for
  the localised not-found page. in `e2e/tests/metadata.test.ts`, remove the german not-found page.

## deploy with caddy

- replace `Dockerfile` with [`Dockerfile`](./Dockerfile), and move [`Caddyfile`](./Caddyfile) to the
  root of the repository. it redirects the root page to the preferred language, and answers the health
  checks. when the languages differ from the template's, adjust the redirects.
- `PUBLIC_APP_BASE_PATH` must start with a slash, and not end with one, e.g. "/my-app".

## deploy with github pages

- delete `Dockerfile`, `.dockerignore` and `.github/auto-deploy-values.yaml`.
- replace `.github/workflows/build-deploy.yaml` with [`github-pages.yaml`](./github-pages.yaml), and
  change `permissions` of the `build-deploy` job in `.github/workflows/validate.yaml`:

  ```yaml
  permissions:
    contents: read
    id-token: write
    pages: write
  ```

- enable github pages in the repository settings, with "github actions" as source.
- when using a custom domain, change `PUBLIC_APP_BASE_PATH` and `PUBLIC_APP_BASE_URL` in the workflow.

## check the result

delete `docs/static-hosting/` and its links, and run `pnpm run format:check`, `pnpm run lint:check`,
`pnpm run types:check`, `pnpm test`, and `pnpm run test:e2e:docker`.
