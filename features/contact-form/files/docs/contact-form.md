# contact form

the [contact page](../src/pages/[locale]/contact.astro) has a form, whose messages are
[sent by email](../src/lib/email/send-email.ts). replies go to the address in the form. the form also works
without javascript. it needs a server, so it does not work with
[static hosting](./static-hosting/readme.md).

## environment variables

| environment variable       | required | description                   |
| -------------------------- | -------- | ----------------------------- |
| EMAIL_ADDRESS              | true     | recipient and sender          |
| EMAIL_SERVICE_API_BASE_URL | false    | mailpit api, for e2e tests    |
| EMAIL_SMTP_PASSWORD        | false    |                               |
| EMAIL_SMTP_PORT            | true     | email server port, e.g. "587" |
| EMAIL_SMTP_SERVER          | true     | email server hostname         |
| EMAIL_SMTP_USERNAME        | false    |                               |

for deployments, set them as github secrets with the prefix `K8S_SECRET_`.

## local development

start [mailpit](https://mailpit.axllent.org), which shows all emails on <http://localhost:8025>, and never
delivers them. the end-to-end tests need it as well when they run without docker:

```bash
pnpm run dev:services:email:up
pnpm run dev:services:email:down
```

## spam

bots which fill in a hidden field get the same response as people, but nothing is sent.
