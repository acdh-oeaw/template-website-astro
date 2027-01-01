# optional features

not every website needs every feature. there are two kinds, and agents can add and remove both with the
[`template-features` skill](../.claude/skills/template-features/SKILL.md).

## features which can be added

the template has these in `features/`. they are complete, with tests and documentation. ci of the template
runs all checks and end-to-end tests with each one:

- `contact-form`: contact page, which sends messages by email
- `navigation-drawer`: side panel for the navigation on small screens, instead of the menu below the header
- `site-search`: page with full-text search of all pages. needs no search server
- `typesense-search`: page to search and filter records, like those of a database, in typesense

`site-search` and `typesense-search` cannot be combined, because both add the search page.

```bash
pnpm run feature list
pnpm run feature add contact-form
pnpm run feature remove contact-form
```

[`config/template.json`](../config/template.json) has the commit of the template which the website is based
on, and the features which were added. the script fetches that commit, compares the template with and without
the feature, and merges the difference into the website, like git. so a website only gets conflicts where it
changed the same code, and does not need its own copy of `features/`. resolve them, add the files with
`git add`, and run the command again with `--continue`. `add` also prints what is left to do.

the [`update-template` skill](../.claude/skills/update-template/SKILL.md) picks later commits of the template
with `pnpm run feature pick <hash>...`, which also applies what they change in the features which were added.

## built-in features

the cms, with the rss feed, and analytics are part of the template.
[`config/built-in-features.ts`](../config/built-in-features.ts) lists them, with the files, dependencies and
environment variables they use, and how to remove them.

## change a feature

this is only for the template, where each feature is a folder in `features/`:

- `feature.json`: the description, the steps which are left to do after adding it, and the names of features
  which it cannot be combined with, in `conflicts` of both, are written by hand.
  the dependencies, with the version range the feature was tested with, the scripts and the messages are not
- `files/`: the new files, at their real paths
- `changes.patch`: the edits of files which exist without the feature. keep them small, because each can
  conflict with changes of a website. don't change `content/`, which every website replaces: describe it in
  the steps instead

small changes can be made in `files/` directly. linting, type checking and tests ignore this folder, so for
others, or when a change of the template breaks a patch, add the feature to the template first:

```bash
pnpm run feature edit contact-form
# resolve conflicts, and run it again with --continue
# change the feature, and run the checks
pnpm run feature save contact-form
```

when a feature deletes a file which has changed in the template, git cannot merge the patch, and `edit` fails.
apply the rest with `git apply --index --3way --exclude=<file> features/<name>/changes.patch`, delete the
file, and run `edit` again with `--continue`.

`save` writes the changes to `features/contact-form/`, and reverts them. `edit` with a new name creates a
feature. then add its name to the matrix in [`validate.yaml`](../.github/workflows/validate.yaml).

ci also checks that each patch applies exactly, that the features can be combined, and that removing one
restores the template. ci of websites tests a feature which was added like the rest of the website.
