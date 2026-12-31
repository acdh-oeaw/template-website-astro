---
name: template-features
description: Add or remove optional features of the website, like the contact form, the cms, site search, the rss feed, or analytics. Use when the user wants to add, remove, drop, or opt in or out of a feature of the template.
---

# Add or remove a feature

There are two kinds, see [`docs/optional-features.md`](../../../docs/optional-features.md). If the user did
not name a feature, run `pnpm run feature list`, read `config/built-in-features.ts`, and ask.

## Features which can be added

1. Check that `commit` in `config/template.json` is set. If it is `null`, find it with steps 2 and 3 of the
   [`update-template` skill](../update-template/SKILL.md), set it, and commit that. If the list lacks a
   feature, the template added it later, so update the website first.
2. Commit or stash changes, and run `pnpm run feature add <name>` or `pnpm run feature remove <name>`.
   Resolve conflicts by keeping the changes of the website, add the files with `git add`, and run it again
   with `--continue`.
3. After adding, read the diff, and adapt the new code to what the website changed or removed. Do the steps
   which the command printed, add new variables from `.env.local.example` to `.env.local`, and translate new
   messages for languages which the template does not have.
4. After removing, delete what the website added for the feature, except for content, which needs a
   confirmation. Search for remaining mentions, like links in `content/`, which are not type-checked. Add
   dependencies again which the website uses itself.
5. Continue with [checks](#checks).

## Built-in features

`config/built-in-features.ts` lists these. Remove the code of a feature instead of adding a flag to disable
it. Deleting its paths leaves type errors at most remaining references, so the checks find much of what needs
to change.

1. Delete the `paths` of the feature. When the project has changed or reused one of these files, ask first.
2. Do each of the feature's `steps`.
3. Remove its `variables` from `src/config/env.config.ts`, `.env.local.example`, `Dockerfile`,
   `e2e/docker/compose.yaml`, `.github/workflows/`, and the table in `docs/contributing.md`.
4. Remove its `dependencies` with `pnpm remove`.
5. Run `pnpm run types:check`, and remove each reference it reports. Remove references, don't stub them.
6. Search the repository for remaining mentions of its paths, dependencies and variables, for example in
   `docs/`, `readme.md` and `.oxlintrc.json`. Remove the ones which only concern this feature.
7. Remove its entry from `config/built-in-features.ts`, and fix the steps of other features which mention
   something that no longer exists.
8. Continue with [checks](#checks).

## Checks

1. Run `pnpm run format:fix`, `pnpm run lint:check`, `pnpm run types:check`, `pnpm test`, and
   `pnpm run test:e2e:docker`. When the header or footer has changed, update screenshots with
   `pnpm run test:e2e:update-snapshots`, and look at the changes before accepting them.
2. Commit each feature as one commit, and tell the user about GitHub variables, secrets and external services
   which are needed, or no longer needed. Don't delete them.
