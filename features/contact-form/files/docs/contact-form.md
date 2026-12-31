# contact form

the [contact page](../src/pages/[locale]/contact.astro) has a form, whose messages are
[sent by email](../src/lib/email/send-email.ts). replies go to the address in the form. the form also works
without javascript. it needs a server, so it does not work with
[static hosting](./static-hosting/readme.md).

## environment variables

| environment variable             | required | description                   |
| -------------------------------- | -------- | ----------------------------- |
| CONTACT_FORM_TRUSTED_PROXY_COUNT | false    | rate limit, default "0" (off) |
| EMAIL_ADDRESS                    | true     | recipient and sender          |
| EMAIL_SERVICE_API_BASE_URL       | false    | mailpit api, for e2e tests    |
| EMAIL_SMTP_PASSWORD              | false    |                               |
| EMAIL_SMTP_PORT                  | true     | email server port, e.g. "587" |
| EMAIL_SMTP_SERVER                | true     | email server hostname         |
| EMAIL_SMTP_USERNAME              | false    |                               |

for deployments, set them as github secrets or variables with the prefix `K8S_SECRET_`.

## local development

start [mailpit](https://mailpit.axllent.org), which shows all emails on <http://localhost:8025>, and never
delivers them. the end-to-end tests need it as well when they run without docker:

```bash
pnpm run dev:services:email:up
pnpm run dev:services:email:down
```

## spam

bots which fill in a hidden field get the same response as people, but nothing is sent.

### rate limit

the website can also limit each address to 5 messages in an hour. this is off by default, because with the
ingress class `traefik` the website does not receive the addresses of clients, so everyone would share one
limit. to turn it on:

1. ask a sysadmin to approve the ingress class `traefik-proxy-protocol` for the website. the proxy in front of
   the cluster must send the host there. otherwise, the url responds with a 404 page of the cluster, and
   cert-manager gets no certificate.
2. after the approval, set it in [`auto-deploy-values.yaml`](../.github/auto-deploy-values.yaml):

   ```yaml
   ingress:
     className: "traefik-proxy-protocol"
   ```

   when the website was already deployed with another class, delete its certificate after deploying the
   change, so that cert-manager creates it again with the new class. otherwise, renewals can fail, which only
   shows when the old certificate expires. find its name with `kubectl get certificate -n <namespace>`, and
   delete it with `kubectl delete certificate <name> -n <namespace>`.

3. set the number of addresses which trusted proxies add to the `x-forwarded-for` header. this is 1 on the
   acdh cluster, although there is another proxy in front of it, because traefik replaces the header:

   ```bash
   gh variable set K8S_SECRET_CONTACT_FORM_TRUSTED_PROXY_COUNT --body 1
   ```

   when tls is terminated before the cluster, like for a path on `www.oeaw.ac.at`, that proxy can add another
   address, so check the header which the website receives first.

4. deploy, check that the website receives the addresses of clients, and not the one of a proxy, and send a
   test message. when the number is higher than the number of addresses in the header, sending fails, and the
   reason is in the logs.

the limit is in memory, so it is separate for each instance of the website, and a restart resets it.
