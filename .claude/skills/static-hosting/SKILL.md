---
name: static-hosting
description: Change the website from a node.js server to a fully static build, served with caddy in the acdh cluster, or with github pages. Use when the user wants a static site, github pages, or no server.
---

# Change to static hosting

Follow [`docs/static-hosting/readme.md`](../../../docs/static-hosting/readme.md).

1. Ask whether the site should be served with caddy in the acdh cluster, or with github pages, unless
   the user has said so.
2. The contact form needs a server. When the website has it, tell the user that it will be removed, and
   remove it with the `template-features` skill, in its own commit. Tell the user that content can then only be
   edited in the cms when running the website locally.
3. Do the steps in "generate a static build", then the ones for the chosen host.
4. Run the checks listed at the end of the page, and commit the change as one commit.
5. Tell the user what is left to do, like enabling github pages in the repository settings.
