---
name: remove-feature
description: Remove an optional feature from the website, like the contact form, the cms, site search, the rss feed, or analytics. Use when the user wants to remove, drop or opt out of a feature listed in `config/features.ts`.
---

# Remove a feature

`config/features.ts` lists the optional features. Remove the code of a feature instead of adding a
flag to disable it. Deleting its paths leaves type errors at most remaining references, so the
checks find much of what needs to change.

1. Read the feature in `config/features.ts`. If the user did not name one, list the features with
   their descriptions, and ask.
2. Delete its `paths`. When the project has changed or reused one of these files, ask first.
3. Do each of the feature's `steps`.
4. Remove its `variables` from `src/config/env.config.ts`, `.env.local.example`, `Dockerfile`,
   `e2e/docker/compose.yaml`, `.github/workflows/`, and the table in `docs/contributing.md`.
5. Remove its `dependencies` with `pnpm remove`.
6. Run `pnpm run types:check`, and remove each reference it reports. Remove references, don't stub
   them.
7. Search the repository for remaining mentions of its paths, dependencies and variables, for example
   in `docs/`, `readme.md` and `.oxlintrc.json`. Remove the ones which only concern this feature.
8. Remove its entry from `config/features.ts`, and fix the steps of other features which mention
   something that no longer exists.
9. Run `pnpm run format:fix`, `pnpm run lint:check`, `pnpm run types:check`, `pnpm test`, and
   `pnpm run test:e2e:docker`. When the header or footer has changed, update screenshots with
   `pnpm run test:e2e:update-snapshots`, and look at the changes before accepting them.
10. Commit the removal as one commit, and tell the user about GitHub variables, secrets and external
    services which are no longer needed. Don't delete them.
