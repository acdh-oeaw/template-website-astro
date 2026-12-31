---
name: static-hosting
description: Change the website from a node.js server to a fully static build, served with caddy in the acdh cluster, or with github pages. Use when the user wants a static site, github pages, or no server.
---

# Change to static hosting

Follow [`docs/static-hosting/readme.md`](../../../docs/static-hosting/readme.md).

1. Ask whether the site should be served with caddy in the acdh cluster, or with github pages, unless
   the user has said so.
2. The contact form and the cms need a server. Tell the user that they will be removed, and remove
   those which the website has with the `template-features` skill, each in its own commit.
3. Do the steps in "generate a static build", then the ones for the chosen host.
4. Run the checks listed at the end of the page, and commit the change as one commit.
5. Tell the user what is left to do, like enabling github pages in the repository settings.
