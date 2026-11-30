# Deployment and email delivery

## Build the website

Use Node.js 22.12+ (24 recommended):

```sh
npm ci
npm run build
npm run check
```

Upload **the contents of `dist/`**, including `index.html`, `assets/`, and `api/`, to the domain's web root, such as cPanel's `public_html`. The host does not need Node.js or a database. Vite uses relative asset paths, so subdirectory hosting is supported. Navigation uses section anchors and does not require route rewrites.

`npm run preview` serves the compiled frontend locally. You can also open `dist/index.html` directly from disk after building. Keep the entire build together; the root source `index.html` is a development entry, not the deployable website.

Static hosts can serve the frontend. They cannot execute the bundled PHP endpoint. For email on a static host, provide a compatible backend through `VITE_CONTACT_ENDPOINT`; the public production form expects an operational endpoint.

## Configure the PHP contact endpoint

The included endpoint requires PHP 8.1+ with a working `mail()` transport. Email delivery is disabled by default.

Edit `public/api/contact-config.php` before rebuilding:

```php
return [
    'enabled' => true,
    'recipient' => 'hello@your-domain.example',
    'from_email' => 'website@your-domain.example',
    'rate_limit_count' => 5,
    'rate_limit_window' => 900,
];
```

Replace the example addresses with real mailboxes. Use a sender on your hosted domain; the visitor's address becomes `Reply-To`. Rebuild and upload after changing source configuration. If you configure the deployed `api/contact-config.php` directly, keep the source configuration in sync privately before future rebuilds. Do not commit production mailbox changes to the public repository.

In cPanel, confirm the sender in **Email Accounts**, then check **Email Deliverability** for SPF/DKIM. Submit a test inquiry after deployment and check the recipient inbox, spam folder, and **Track Delivery**. A successful PHP mail handoff does not guarantee inbox placement.

## Optional frontend configuration

Copy `.env.example` to `.env` if needed:

```dotenv
VITE_CONTACT_EMAIL=hello@your-domain.example
VITE_CONTACT_ENDPOINT=
```

`VITE_CONTACT_EMAIL` displays an optional public email address. An empty endpoint uses the relative `api/contact.php` on production domains. Localhost and file previews prepare a downloadable brief instead. An explicit endpoint override is intended for a compatible backend; configure its origin policy appropriately.

All `VITE_` values are public browser configuration. Never put SMTP passwords or private API keys in them.

## Validation and privacy

```sh
npm run check:contact
```

These tests require PHP and use mock transport; they send no real email. They cover input validation, routing, header injection, honeypot behavior, rate limiting, disabled configuration, transport failure, HTTP methods, same-origin checks, and response handling.

The endpoint stores no inquiry database. Submitted emails remain in the receiving mailbox; temporary rate-limit files store timestamps under hashed identifiers. Your hosting provider may retain normal server logs. Failed submissions leave a downloadable brief available to the visitor.

The website loads selected campaign images from Unsplash and typography from Google Fonts. Those providers receive the connection information needed to serve their resources. No analytics or advertising pixels are bundled.
