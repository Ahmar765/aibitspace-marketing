# Website screenshots

Actual browser captures of the compiled React website, taken with reduced motion enabled so each screenshot shows a settled state. Files are checked into the repository so GitHub can display them without a running deployment.

| File | Viewport | View |
| --- | --- | --- |
| [hero-desktop.png](hero-desktop.png) | 1440 × 1000 | Homepage and original orange-visor hero |
| [work-desktop.png](work-desktop.png) | 1440 × 1000 | Aurelia campaign story dialog |
| [strategy-desktop.png](strategy-desktop.png) | 1440 × 1000 | Interactive strategy finder |
| [contact-desktop.png](contact-desktop.png) | 1440 × 1000 | Project inquiry and downloadable brief form |
| [hero-mobile.png](hero-mobile.png) | 390 × 844 | Mobile homepage |
| [strategy-mobile.png](strategy-mobile.png) | 390 × 844 | Mobile strategy finder |

## Refresh

Requires Node.js 22.12+ and a local installation of Chrome, Chromium, or Edge.

```sh
npm ci
npm run build
npm run screenshots
```

The script starts a temporary local production preview, opens a temporary headless browser profile, takes six PNG captures, checks for horizontal overflow and browser exceptions, and exercises the campaign dialog, FAQ, and strategy-to-form handoff. It sends no inquiries and closes the browser and server afterward.

If browser discovery fails, set `CHROME_PATH` to the Chromium executable. On PowerShell:

```powershell
$env:CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
npm run screenshots
```

Google Fonts and Unsplash photographs require internet access. The selected views use local hero artwork and a campaign story dialog so remote photographs are not needed for their main content. Font fallbacks may appear when capturing offline. Review the captures before committing them.
