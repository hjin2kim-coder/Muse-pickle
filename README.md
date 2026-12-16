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
- Optional text watermark with 10–80% opacity and five positions
- Output as JPG, WebP or PNG with a 70–100% quality slider
- Side-by-side original vs. converted resolution and file size, per-image and ZIP download
- Korean / English interface (the `<html lang>` attribute follows the toggle), responsive layout tuned
  for 360–430px phones
- Search & sharing metadata (title, description, canonical, Open Graph, Twitter card), SVG favicon,
  `robots.txt` and `sitemap.xml`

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
