---
name: template-setup
description: Set up a new website created from this template, by choosing which optional features to keep, how to host it, naming it, and replacing the template's defaults. Use when the user starts a new project from the template, or asks to set up or initialize the website.
---

# Set up a website from the template

Run this once, in a new repository created from the template. Ask before anything else, and change
nothing until the user has answered.

1. Check that this is a fresh copy: the `name` in `package.json` is `@acdh-oeaw/website`, and the
   title in `content/*/metadata/` is the template's. Otherwise ask whether to continue.
2. Ask in one round, and leave out what the user has already said:
   - which features in `config/features.ts` to keep, with their descriptions
   - whether the site needs a server, or should be static: see
     [`docs/static-hosting/readme.md`](../../../docs/static-hosting/readme.md). a static site cannot have the contact
     form or the cms
   - which languages the site is in, and which is the default
   - the title and description of the site in each language, the name of its publisher (`creator`), and the social media links
     of the project and of the publisher, which are separate lists
   - the public url, the kubernetes namespace, and the redmine service id, if they are known yet
3. Remove each feature the user did not keep with the `remove-feature` skill, in a commit of its own.
4. For a static site, follow the `static-hosting` skill.
5. Set the languages in `src/lib/i18n/locales.ts` and `src/lib/i18n/routing.ts`, and update
   `messages/`, `content/`, `src/lib/content/keystatic/config.ts`, and the tests, if they differ from
   the template's.
6. Name the site: `name` in `package.json`, `app_name` in `.github/workflows/build-deploy.yaml`,
   `content/*/metadata/`, `subjectPrefix` in `src/config/email.config.ts`, the brand name in
   `src/lib/content/keystatic/config.ts`, `name` in `e2e/docker/compose.yaml`, and the heading and
   links in `readme.md` and `docs/`. Replace logos and icons in `public/` when the user provides them.
7. Create `.env.local` from `.env.local.example` if it is missing, and set `PUBLIC_APP_SERVICE_ID`.
   Don't use a placeholder: ask for the service id.
8. Delete this skill, and the section about using the template in `readme.md`.
9. Run `pnpm install`, `pnpm run format:check`, `pnpm run lint:check`, `pnpm run types:check`,
   `pnpm test`, and `pnpm run test:e2e:docker`. Update screenshots with
   `pnpm run test:e2e:update-snapshots`, and look at the changes before accepting them.
10. Commit the rest as one commit, and list what is left for the first deployment, from the
    deployment section and the checklist in [`docs/contributing.md`](../../../docs/contributing.md).
    Offer to set GitHub variables with `gh`, but ask before each change to GitHub, and never ask for a
    secret in the chat: the user runs `gh secret set`, which prompts for it.
