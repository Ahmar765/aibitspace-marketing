# Security

For a security issue, avoid posting credentials, visitor inquiries, or exploit details in a public issue. Contact the repository owner privately through their GitHub profile. If private vulnerability reporting is enabled for this repository, use **Security → Report a vulnerability**.

The contact endpoint ships with email delivery disabled. Configure its sender and recipient on your PHP host before enabling it. Never place mail credentials or private API keys in `VITE_` variables; those values are included in the browser bundle.

The PHP endpoint validates input, rejects cross-site browser submissions and header injection, includes a honeypot, and limits repeat requests. Hosting-level TLS, PHP updates, mailbox delivery, and server access remain the deployer's responsibility. Run `npm run check:contact` after changing the endpoint; the checks use mock mail transport and send no real email.
