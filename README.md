<p align="center">
  <img src="public/assets/favicon.svg" width="64" height="64" alt="AibitSpace symbol" />
</p>

<h1 align="center">AibitSpace</h1>
<p align="center"><strong>Ideas with intention. Marketing with momentum.</strong></p>
<p align="center">A cinematic marketing agency website built with React and Vite.<br />Bold typography, original artwork, purposeful motion, and a working inquiry flow.</p>

<p align="center">
  <a href="https://github.com/Ahmar765/aibitspace-marketing/actions/workflows/ci.yml"><img src="https://github.com/Ahmar765/aibitspace-marketing/actions/workflows/ci.yml/badge.svg" alt="Build and verification status" /></a>
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=111" alt="React 18.3" />
  <img src="https://img.shields.io/badge/Vite-6.4-646CFF?logo=vite&logoColor=white" alt="Vite 6.4" />
  <img src="https://img.shields.io/badge/Node.js-22.12%2B-339933?logo=nodedotjs&logoColor=white" alt="Node.js 22.12 or newer" />
  <img src="https://img.shields.io/badge/PHP-8.1%2B-777BB4?logo=php&logoColor=white" alt="Optional PHP 8.1 or newer backend" />
</p>

<p align="center">
  <a href="#website-preview">Screenshots</a> ·
  <a href="#run-locally">Quick start</a> ·
  <a href="#what-you-can-explore">Features</a> ·
  <a href="docs/DEPLOYMENT.md">Deployment</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

## Website preview

![AibitSpace desktop homepage: orange visor artwork and editorial agency typography](docs/screenshots/hero-desktop.png)

| Campaign story | Interactive strategy finder |
| --- | --- |
| [![Aurelia campaign story dialog on desktop](docs/screenshots/work-desktop.png)](docs/screenshots/work-desktop.png) | [![Strategy finder on desktop](docs/screenshots/strategy-desktop.png)](docs/screenshots/strategy-desktop.png) |

<p align="center">
  <a href="docs/screenshots/hero-mobile.png"><img src="docs/screenshots/hero-mobile.png" width="260" alt="AibitSpace homepage on a 390px mobile viewport" /></a>
  &nbsp;&nbsp;
  <a href="docs/screenshots/strategy-mobile.png"><img src="docs/screenshots/strategy-mobile.png" width="260" alt="Strategy finder on mobile" /></a>
</p>

[View the inquiry section](docs/screenshots/contact-desktop.png) · [Browse all screenshots](docs/screenshots)

These are browser captures of the production build. See the [capture notes](docs/screenshots/README.md) for viewport sizes and reproduction instructions.

## What you can explore

| Experience | Details |
| --- | --- |
| Cinematic entrance | Chrome sphere, orbital graphics, staggered wordmark, and split-shutter reveal. Skip and Escape controls, a resource deadline, and a reduced-motion path keep it usable. |
| Campaign stories | Five illustrative brand campaigns, each with a readable detail dialog and its own creative direction. |
| Motion and navigation | Floating section-aware navigation, eased scrolling, reading progress, sticky service cards, pointer depth, and a custom cursor for supported mouse devices. |
| Strategy finder | Three business priorities produce a starting service mix. The selected direction carries into the inquiry form while preserving visitor edits. |
| Editorial content | Three full insight articles, a manual commitments carousel, six FAQ accordions, and a 24-second motion reel with playback controls. |
| Inquiry flow | Form validation, a downloadable project brief for local previews, and an optional PHP email endpoint for compatible hosting. |
| Responsive access | Mobile and desktop layouts, keyboard navigation, native dialogs, visible focus states, a skip link, and reduced-motion support. |

Campaign brands are **illustrative concepts**. The site does not claim client results, testimonials, platform partnerships, or certifications.

## Run locally

Requires **Node.js 22.12+**; Node.js 24 is recommended. PHP is optional for frontend development.

```sh
git clone https://github.com/Ahmar765/aibitspace-marketing.git
cd aibitspace-marketing
npm ci
npm run dev
```

Open **http://127.0.0.1:5173**. Google Fonts and the external campaign photographs require internet access; local artwork and system font fallbacks are included.

## Build and verify

```sh
npm run build
npm run check
npm run check:contact
```

The contact checks require **PHP 8.1+** and send no real email. Frontend checks verify rendering, section order, anchor destinations, content coverage, production assets, smooth scrolling, and intro timing. GitHub Actions runs these checks on pushes to `main` and pull requests, and saves the deployable build as a workflow artifact.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the React development server. |
| `npm run build` | Compile and finalize the production output in `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm run check` | Run frontend, asset, scrolling, and intro checks after building. |
| `npm run check:contact` | Run PHP validation and HTTP integration checks using mock mail transport. |
| `npm run screenshots` | Capture desktop and mobile previews using a local Chromium browser; also exercise the campaign dialog, strategy handoff, and FAQ. |

The finished build supports opening `dist/index.html` directly from disk. Build it first and keep its `assets/` directory beside it.

## Deployment and contact setup

Upload the **contents of `dist/`** to your web root. Static hosting supports the frontend; the bundled contact endpoint requires **PHP 8.1+** and a configured mail transport. Relative asset paths support subdirectory deployment.

**Email delivery ships disabled.** Configure `public/api/contact-config.php` with your real sender and recipient before enabling it, rebuilding, and uploading. On localhost or a file preview, the form prepares a brief on the visitor's device instead of sending email.

Optional public frontend configuration is documented in [.env.example](.env.example). Never put passwords or private API keys in `VITE_` variables.

See [Deployment and email delivery](docs/DEPLOYMENT.md) for configuration, cPanel instructions, and delivery verification.

## Project structure

```text
├── .github/                  # CI, issue form, and pull request template
├── docs/
│   ├── screenshots/          # Actual desktop and mobile browser captures
│   └── DEPLOYMENT.md         # Hosting and contact configuration
├── public/
│   ├── assets/               # Original hero artwork and favicon
│   └── api/                  # PHP contact endpoint, handler, and configuration
├── scripts/                  # Build finalization, verification, and captures
├── src/
│   ├── components/           # Sections, navigation, dialogs, and strategy finder
│   ├── data/content.js       # Agency details, campaigns, articles, and reel
│   ├── hooks/                # Motion, scrolling, and pointer interactions
│   ├── lib/                  # Contact, intro, and scroll logic
│   ├── App.jsx               # Page composition and interaction state
│   └── styles.css            # Responsive design and motion
└── vite.config.js            # Relative-path production build
```

To customize the site, start with `src/data/content.js`, section copy in `src/components/Sections.jsx`, and `src/styles.css`. Inquiry options live in `src/components/Contact.jsx`; suggested plans live in `src/components/StrategyFinder.jsx`.

## Contributing and asset rights

Read [CONTRIBUTING.md](CONTRIBUTING.md) for development conventions and [SECURITY.md](SECURITY.md) for reporting security issues. Artwork origins, external photographs, font dependencies, and the supplied design reference are recorded in [ASSETS.md](ASSETS.md).

This repository currently has no general open-source license. Public visibility does not grant permission to reuse all code, branding, or third-party assets; contact the owner about licensing.
