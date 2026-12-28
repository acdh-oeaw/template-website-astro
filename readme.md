# website template

template repository for project websites, built with [`astro`](https://astro.build) and
[`keystatic cms`](https://keystatic.com).

## how to edit content

use the cms at <https://template-website-astro.acdh-dev.oeaw.ac.at/admin> (this will commit changes
to the github repository).

when running locally, the cms is available at <http://localhost:3000/admin> (this will save changes
to the local filesystem).

## development

see [docs/contributing.md](./docs/contributing.md).

## how to use this template

create a new repository from this template, and ask an agent to set it up, which follows the
[`template-setup` skill](./.claude/skills/template-setup/SKILL.md), or follow the steps there by hand.

features which not every website needs, like the contact form, the cms, the rss feed, or site search,
are listed in [`config/features.ts`](./config/features.ts), with the files, dependencies and
environment variables they use. to remove one, use the
[`remove-feature` skill](./.claude/skills/remove-feature/SKILL.md).

the template is deployed as a node.js server. to host a fully static website with caddy or github
pages instead, see [docs/static-hosting/readme.md](./docs/static-hosting/readme.md).
