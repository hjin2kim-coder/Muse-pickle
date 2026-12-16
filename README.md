# SellerResize

A browser-only image resizer for online sellers. Drop product photos in, pick a platform preset,
and download finished files — alone or as a ZIP.

**No uploads, no accounts, no server.** Every pixel is processed in the browser with the HTML5
Canvas API; images never leave the device.

## Presets

| Preset | Size | Ratio |
| --- | --- | --- |
| Etsy Listing | 2000 × 1500 | 4:3 |
| Kmong Thumbnail | 652 × 488 | 4:3 |
| SmartStore Square | 1000 × 1000 | 1:1 |
| Pinterest Pin | 1000 × 1500 | 2:3 |
| Instagram Post | 1080 × 1080 | 1:1 |
| Instagram Story | 1080 × 1920 | 9:16 |
| YouTube Thumbnail | 1280 × 720 | 16:9 |
| Naver Blog | 1000 × 750 | 4:3 |

Plus **Custom size**: type any width × height between 50 and 4096 px; the ratio is shown live and
the preview, converted image and file names (`_WxH`) follow immediately.

## Features

- Drag & drop up to 10 images at once (PNG / JPG / WebP)
- Fill & Crop (cover) or Fit with Padding (contain), background color and 0–15% padding
- **Crop anchor** (top/left · center · bottom/right) while Fill & Crop is selected, so the part that
  gets trimmed is your choice — applied to the live preview, the single download and the ZIP
- **File name prefix**: leave it empty to keep `{original}_{w}x{h}.{ext}`, or type one (e.g.
  `test_item`) to get `test_item_01_{w}x{h}.{ext}` numbering for every file, single and inside the
  ZIP; each preview card shows the output file name before you download
- Optional text watermark with 10–80% opacity and five positions
- Output as JPG, WebP or PNG with a 70–100% quality slider
- Side-by-side original vs. converted resolution and file size, per-image and ZIP download
- Korean / English interface (the `<html lang>` attribute follows the toggle), responsive layout tuned
  for 360–430px phones
- Search & sharing metadata (title, description, canonical, Open Graph, Twitter card), SVG favicon,
  `robots.txt` and `sitemap.xml`

## Analytics & ads (optional, off by default)

`src/siteConfig.js` holds three empty slots. While they are empty nothing changes: no Google script
is requested and no ad box is drawn, so there is no console error and no empty gap in the layout.
Fill them in (or set the matching Vite env vars) and the tags switch on by themselves.

| Setting | Where to find it | Env var |
| --- | --- | --- |
| `gaMeasurementId` (`G-…`) | GA4 → Admin → Data streams → Measurement ID | `VITE_GA_MEASUREMENT_ID` |
| `adsenseClientId` (`ca-pub-…`) | AdSense → Account → Account information | `VITE_ADSENSE_CLIENT_ID` |
| `adsenseSlotId` (digits) | AdSense → Ads → By ad unit → display unit → `data-ad-slot` | `VITE_ADSENSE_SLOT_ID` |

- GA4: `gtag.js` is loaded once and one `config` call is sent (IP anonymised).
- AdSense: the loader script is added once and one responsive unit (`data-ad-format="auto"`,
  `data-full-width-responsive="true"`) renders at the bottom of the page, under the results.
- IDs that do not match the expected shape are ignored, and ads need both the client and slot ID, so
  a half-filled config can never produce a broken slot.

Local override without touching the repo:

```bash
# .env.local
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
VITE_ADSENSE_CLIENT_ID=ca-pub-0000000000000000
VITE_ADSENSE_SLOT_ID=1234567890
```

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173/Muse-pickle/
npm run build    # static output in dist/
```

## Deploy

The site is published to GitHub Pages from the `gh-pages` branch at
`https://hjin2kim-coder.github.io/Muse-pickle/`, so `vite.config.js` sets `base: '/Muse-pickle/'`.

```bash
npm run build
# publish dist/ to the gh-pages branch
```

`deploy-workflow.example.yml` is a ready-made GitHub Actions pipeline. To use it, copy it to
`.github/workflows/deploy.yml` (that needs a token with `workflows` permission) and switch
Settings → Pages → Source to **GitHub Actions**.

## Stack

React 18 · Vite 5 · Tailwind CSS 3 · JSZip
