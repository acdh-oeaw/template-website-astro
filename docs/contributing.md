# website template

template repository for project websites, built with [`astro`](https://astro.build) and
[`@acdh-oeaw/cms`](https://github.com/acdh-oeaw/cms).

## prerequisites

- [node.js v26](https://nodejs.org/en/download)
- [pnpm v12](https://pnpm.io/installation)

> [!TIP]
>
> you can use `pnpm` to install the required node.js version with `pnpm runtime set node 26 --global`

## environment variables

set required environment variables in `.env.local`. start by copying the example file:

```bash
cp .env.local.example .env.local
```

| environment variable                | required | default    | description                    |
| ----------------------------------- | -------- | ---------- | ------------------------------ |
| CMS_GITHUB_APP_ID                   | false    |            | github app id                  |
| CMS_GITHUB_APP_INSTALLATION_ID      | false    |            | github app installation id     |
| CMS_GITHUB_APP_PRIVATE_KEY          | false    |            | github app private key         |
| CMS_GITHUB_CLIENT_ID                | false    |            | github app client id           |
| CMS_GITHUB_CLIENT_SECRET            | false    |            | github app client secret       |
| CMS_GITHUB_REPOSITORY               | false    |            | "owner/name" of the repository |
| CMS_MODE                            | false    | "local"    | set to "github" in production  |
| CMS_SESSION_SECRET                  | false    |            | at least 32 characters         |
| PUBLIC_APP_BASE_PATH                | false    | "/"        | optional base path             |
| PUBLIC_APP_BASE_URL                 | true     |            | deployment base url            |
| PUBLIC_APP_BOTS                     | false    | "disabled" | indexing by web crawlers       |
| PUBLIC_APP_GOOGLE_SITE_VERIFICATION | false    |            | google search console property |
| PUBLIC_APP_IMPRINT_CUSTOM_CONFIG    | false    | "enabled"  | use imprint text from redmine  |
| PUBLIC_APP_IMPRINT_SERVICE_BASE_URL | true     |            | acdh imprint service base url  |
| PUBLIC_APP_MATOMO_BASE_URL          | false    |            | acdh matomo analytics base url |
| PUBLIC_APP_MATOMO_ID                | false    |            | acdh matomo analytics id       |
| PUBLIC_APP_SERVICE_ID               | true     |            | acdh service id                |

in "local" mode, the cms (`/admin`, `/preview`, `/api/cms`) is only available in the development server,
because it signs in anyone, and writes directly to the file system. production builds only serve these
routes when "github" mode is configured. then, all `CMS_*` variables are required. they are only needed at
runtime, and not to build the website, which always uses the content of the commit that is built.

environment variables are validated in [`src/config/env.config.ts`](../src/config/env.config.ts). when adding
new environment variables, don't forget to add them to [`.env.local.example`](../.env.local.example)
and [`src/config/env.config.ts`](../src/config/env.config.ts) as well.

## development

install dependencies:

```bash
pnpm install
```

run a development server on <http://localhost:3000>:

```bash
pnpm run dev
```

> [!TIP]
>
> this template supports developing in containers. when opening the project in your editor, you
> should be prompted to re-open it in a devcontainer.

## interactive components

most of the website is static html. when a component needs client-side behavior, use the first of these
which works:

1. **html and css**, like `<details>`, `<dialog>`, `popover`, and css anchor positioning. features which
   not all [supported browsers](../astro.config.ts) have need a polyfill which is only downloaded when
   necessary, like the one for [anchor positioning](../src/lib/anchor-positioning/polyfill.ts).
2. **a custom element**, when javascript only changes html which is already on the page. see
   [`navigation-menu.astro`](../src/components/navigation-menu.astro) for an example.
3. **a framework component**, when javascript must create html from data which is only available in the
   browser, like search results with filters. the template does not include a framework for this: add
   one when it is needed. pass data as props, and don't pass astro components as slots.

conventions for custom elements:

- render all html in the `.astro` file, and define the element in a `<script>` in the same file. don't
  use shadow dom, so global styles and slots work.
- add event listeners in `connectedCallback`, with the `signal` of an `AbortController` which is aborted
  in `disconnectedCallback`.
- only query elements inside the custom element, via `data-*` attributes.
- content and navigation must work when javascript is disabled. hide controls which need it with the
  `noscript` variant, like `noscript:hidden`.
- follow the [aria authoring practices guide](https://www.w3.org/WAI/ARIA/apg/patterns/), and add an
  accessibility test for each state of the component, for example when a menu is open.
- the mobile navigation menu is not modal, because it moves the page down and does not cover it. for a side
  panel which covers the page, add the `navigation-drawer` [feature](./optional-features.md) instead of
  changing the styles, because the page behind it must be inert.
- interactive elements must be at least 24px wide and high, which the accessibility tests check. on
  touchscreens, use the `touch-target` utility to extend the tap area of standalone controls to 44px.

## logging

in code which runs on the server, log with `logger` from [`src/lib/log/logger.ts`](../src/lib/log/logger.ts),
not with `console`:

```ts
logger.warn("Record not found.", { id });
logger.error("Failed to load record.", error, { id });
```

in production, each record is one line of json, because the cluster would collect each line of a stack trace
as a separate record. errors include their `cause`. messages from astro have the same format.

when a page or endpoint fails, the [middleware](../src/middleware.ts) already logs the error. astro logs it
a second time, without the cause. only astro logs errors in components which render after the response has
started.

## e2e tests

run end-to-end tests in the same docker container as in ci, so screenshots match:

```bash
pnpm run test:e2e:docker
```

update changed and missing snapshots with:

```bash
pnpm run test:e2e:update-snapshots
```

both commands accept `playwright` options, e.g. `--project chromium`.

to run tests without docker, install browsers with `pnpm run test:e2e:install`, and run
`pnpm run test:e2e`. visual tests may fail, because fonts differ between operating systems.

tests create their own production build, which replaces the `dist` folder when not using docker. they
use a [stand-in for the matomo server](../e2e/lib/matomo-server.ts), so page views are never sent to
the real one. a server which is already running on port 3000 is reused, and must have been built with
the settings in [`e2e/lib/environment.ts`](../e2e/lib/environment.ts). set `PORT` to use a different
port.

## screen reader tests

the [screen reader tests](../e2e/screen-reader/) check what [nvda](https://www.nvaccess.org) says in chrome,
like if a menu is open, with [guidepup](https://www.guidepup.dev). they don't cover other screen readers, so
also try new components with voiceover.

nvda only runs on windows, so the tests have their own [workflow](../.github/workflows/screen-reader.yaml). it
is not a required check, because screen readers sometimes miss a key press. when a test fails, look at
`spoken-phrases.txt` in its report, which has everything that nvda said. on windows, run the tests with:

```bash
pnpm dlx @guidepup/setup setup
pnpm dlx @guidepup/setup install nvda
pnpm run test:e2e:screen-reader
```

the setup changes settings of windows, and the tests need the keyboard and the focused window, so don't use
the computer while they run.

## unit tests

run unit tests with `pnpm test`. they also check that the
[list of built-in features](../config/built-in-features.ts) matches the repository, and test the script
which adds and removes [optional features](./optional-features.md).

## content

content is stored as `json` files in `content/`, and images and downloads in `content/media/`. each entry has
the translations to all languages. edit them in the cms, or by hand, except for files, which should be
uploaded in the cms.

- the [cms config](../src/cms/config.ts) defines the schema for all collections and singletons. after changing
  it, run `pnpm run content:check`, which also runs in ci.
- pages read content with `Astro.locals.content`, and `getStaticPaths` with `cms.createReader()`. see
  `node_modules/@acdh-oeaw/cms/docs/content.md`.
- pages are pre-rendered, so published changes are visible after the next deployment, which every publish
  starts. uploads don't, they are deployed with the next change.
- add images with [`<MediaImage>`](../src/components/content/media-image.astro). pre-rendered pages then have
  images which are resized at build time, and previews the ones which the cms resizes on request.
- new pages are only found after restarting the development server, see
  [this issue](https://github.com/acdh-oeaw/cms/issues/164).
- drafts are only visible in `/preview/`, which needs a page for each pre-rendered page with content. both render
  the same component in [`src/components/pages/`](../src/components/pages/).
- [`<RichText>`](../src/components/content/rich-text.astro) renders rich text, with ids for headings, a table of
  contents, footnotes, syntax highlighting, and typographic quotes.

### when to render pages

by default, pages are pre-rendered. published changes are visible after a few minutes, and the cms shows when.
previews show drafts right away. this fits most project websites, whose content rarely changes: pages stay
online when github is not available, mistakes in the content can fail the build instead of a page, and
static hosting and the `site-search` feature need it.

render pages on request instead when editors publish several times a day, when changes must be visible right
away, or when building all pages takes too long. then pages are cached, and publishing removes those which
show the changed content from the cache. see
[this pull request](https://github.com/atrium-research/atrium-research-eu-website/pull/69) for an example, and
the [cms documentation](https://github.com/acdh-oeaw/cms/blob/main/packages/cms/docs/astro.md#caching):

- add `export const prerender = false` to the pages with content, and replace `getStaticPaths` with a 404
  response for unknown ids. the header and footer have content as well, so the imprint needs it too.
- in `astro.config.ts`, add a `cache` provider with `cacheKeyQueryParams`, and `routeRules` with a `maxAge`.
  the cache in memory only works with a single replica.
- remove `src/pages/preview/`, and `previewPath` from `src/cms/config.ts`. previews use `?preview` instead.
- add `[skip ci]` to all commit messages in `src/cms/config.ts`, and remove `deployments` from
  `src/cms/server.ts`. to also show content which is pushed with git right away, set up the
  [github webhook](https://github.com/acdh-oeaw/cms/blob/main/packages/cms/docs/layers.md#setting-up-github).
- `@astrojs/sitemap` only lists pre-rendered pages, so generate the sitemap from the content.
- the server then depends on github. see [these suggestions](https://github.com/acdh-oeaw/cms/issues/158) for
  outages, and for the first visits after a deployment.

### metadata

social media links in the metadata are separate lists for the project and its publisher, whose name is
the `creator` field. both are shown in the footer, and added to the json-ld metadata as `sameAs`.

> [!IMPORTANT]
>
> the cms does not support `PUBLIC_APP_BASE_PATH` [yet](https://github.com/acdh-oeaw/cms/issues/132).

## deployment

- ask a sysadmin to create a new acdh kubernetes project.
- create a new namespace in that project via [rancher](https://rancher.acdh-dev.oeaw.ac.at), and set
  the `KUBE_NAMESPACE` github variable to that namespace.
- adjust the [`app_name`](../.github/workflows/build-deploy.yaml), which will be the name of the
  deployment in the above namespace.
- set the `PUBLIC_URL` github variable to the application's public url (e.g.
  "https://my-app.acdh-dev.oeaw.ac.at"), and set the `KUBE_INGRESS_BASE_DOMAIN` to the public url's
  base domain (e.g. "acdh-dev.oeaw.ac.at"). `PUBLIC_URL` is required, and used as
  `PUBLIC_APP_BASE_URL` in the deployment.
- when deploying to a production domain (i.e. a domain not ending in "acdh-dev.oeaw.ac.at"), set
  `HELM_UPGRADE_EXTRA_ARGS` to
  `--set 'ingress.annotations.cert-manager\.io/cluster-issuer=acdh-prod'` for "acdh.oeaw.ac.at"
  domains, or to `--set 'ingress.annotations.cert-manager\.io/cluster-issuer=letsencrypt-prod'` for
  any other non-oeaw domains, and ensure `KUBE_INGRESS_BASE_DOMAIN` is set correctly.
- if you haven't yet, create a service issue in the acdh [redmine](https://redmine.acdh.oeaw.ac.at)
  issue tracker, and set the `SERVICE_ID` github variable to the issue number. this should match the
  `PUBLIC_APP_SERVICE_ID` variable in your `.env.local` file.
- ensure required build args (prefixed with `PUBLIC_`) are referenced in both the
  [`Dockerfile`](../Dockerfile), as well as the [validation](../.github/workflows/validate.yaml) and
  [deployment](../.github/workflows/build-deploy.yaml) pipelines, and set as
  [github variables](https://github.com/acdh-oeaw/template-website-astro/settings/variables/actions).
- ensure required runtime environment variables are referenced in the
  [validation](../.github/workflows/validate.yaml) and
  [deployment](../.github/workflows/build-deploy.yaml) pipelines, and set as
  [github secrets](https://github.com/acdh-oeaw/template-website-astro/settings/secrets/actions).
  github secrets need to be prefixed with `K8S_SECRET_` to be automatically copied to the runtime
  environment. in case you need secrets in the docker build context, you can
  [mount a secret in the Dockerfile](https://docs.docker.com/build/building/secrets/).
- ensure both the github repository, as well as the
  [package registry](https://github.com/orgs/acdh-oeaw/packages/container/my-app/settings) is set to
  public.
- the `PUBLIC_APP_BOTS` variable defaults to "disabled", which signals to web crawlers that the
  website should not be indexed, via a `noindex` meta tag on every page. crawlers are still allowed in
  `robots.txt`, because they would not see the meta tag otherwise. when deploying to a production
  domain (i.e. a domain not ending in "acdh-dev.oeaw.ac.at") this should be set to "enabled".

if everything is set up correctly, every git push to the `main` branch will create a new deployment
if the validation pipeline passes.

you can reference the [template repository](https://github.com/acdh-oeaw/template-website-astro) for
a working setup.

> [!NOTE]
>
> by default, this will deploy a `node` server, which will serve pre-rendered pages, assets, and api
> routes. see [static hosting](./static-hosting/readme.md) for a fully static build.

## production deployment checklist

- [ ] update `PUBLIC_URL`, `KUBE_INGRESS_BASE_DOMAIN`, `HELM_UPGRADE_EXTRA_ARGS`
      [github variables](https://github.com/acdh-oeaw/template-website-astro/settings/variables/actions).
- [ ] get a matomo id for the app, and set both `PUBLIC_APP_MATOMO_BASE_URL` and
      `PUBLIC_APP_MATOMO_ID`.
- [ ] set `PUBLIC_APP_BOTS` to "enabled".
- [ ] ensure sitemap includes entries for dynamic pages.
- [ ] optionally, create a google search console property, and provide the verification token as
      `PUBLIC_APP_GOOGLE_SITE_VERIFICATION`. once verified, submit `sitemap-index.xml` in the search
      console settings.
- [ ] ensure [`src/pages/[locale]/rss.xml.ts`](../src/pages/[locale]/rss.xml.ts) generates feed
      entries.
- [ ] set up the cms by [creating a github app](https://github.com/acdh-oeaw/cms/blob/main/packages/cms/docs/layers.md#setting-up-github),
      without webhook. it also needs the repository permission "actions: read-only", to show in the editor when
      published changes are deployed. set the `CMS_*` environment variables as
      [github secrets](https://github.com/acdh-oeaw/template-website-astro/settings/secrets/actions) with the
      prefix `K8S_SECRET_`, for example `K8S_SECRET_CMS_MODE`. everyone with write access to the repository can
      save drafts, and maintainers can publish.
