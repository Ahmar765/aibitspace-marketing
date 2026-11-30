# Contributing

Keep changes focused and describe the visitor behavior they improve. Open an issue before a large redesign so the direction can be discussed first.

## Development

Use Node.js 22.12+ (24 recommended). PHP 8.1+ is required for contact endpoint checks.

```sh
npm ci
npm run dev
```

Before submitting a change:

```sh
npm run build
npm run check
npm run check:contact
```

Check interface changes on a narrow mobile viewport and a desktop viewport. Try keyboard navigation, Escape to close dialogs, and the browser's reduced-motion preference. Keep the local downloadable-brief flow working without a PHP server.

## Content and assets

- Label campaign concepts as illustrative. Add real client claims only with supporting evidence and permission.
- Record new image and font sources in [ASSETS.md](ASSETS.md).
- Keep credentials and private contact configuration out of commits. `VITE_` variables are public browser configuration.
- Keep generated `dist/`, ZIP packages, caches, and dependencies out of the repository.
- Refresh relevant [website screenshots](docs/screenshots) when the design changes. Run `npm run screenshots` after building; the script requires a local Chromium browser.

The repository does not currently grant a general open-source license. Discuss reuse or licensing with the owner before redistributing project assets.
