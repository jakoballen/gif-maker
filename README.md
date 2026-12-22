# Video to GIF

A small website that turns video clips into GIFs for posts and messages. All processing happens in your browser, so videos are never uploaded.

## Features

- Trim to a clip of up to 15 seconds
- Crop by dragging, or with sliders
- Automatic size and quality adjustment for each destination
- Save or share from your phone, or download on desktop
- Responsive layout with light and dark themes
- Optional Google Analytics, loaded only after consent

## Presets

| Preset | Maximum width | Maximum size |
| --- | --- | --- |
| Messages and DMs | 480 px | just under 10 MB |
| Tumblr | 540 px | just under 10 MB (aims for 3 MB) |
| Discord | 540 px | just under 20 MB |
| Small file | 400 px | 2 MB |
| Best quality | 720 px | 25 MB |

Platform limits change, so check them now and then. The presets are in `app.js` (`PRESETS`).

## Running locally

There is no build step and there are no dependencies. From the project folder:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Deploying

Upload the files to any static host with HTTPS, such as GitHub Pages or Netlify. Sharing from a phone requires HTTPS.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Main page |
| `privacy.html` | Privacy notice |
| `style.css` | Styles |
| `app.js` | Interface, trimming, cropping and frame capture |
| `gif.js` | Color palette and GIF compression |
| `consent.js` | Analytics consent |
| `favicon.svg`, `apple-touch-icon.png` | Icons |

## Configuration

1. Replace `YOUR-USERNAME` in the footer links in both HTML files.
2. Fill in the bracketed details in `privacy.html`.
3. Optional: set `GA_ID` in `consent.js` to a `G-` or `GTM-` ID. Don't paste Google's snippet into the HTML.

If you add other tags or third-party services, update the privacy notice and the `Content-Security-Policy` line in both HTML files.

## Accessibility and privacy

The site is designed with WCAG 2.2 AA and GDPR in mind, including keyboard controls, an alternative to dragging, a pause button for the GIF and opt-in analytics. It has not been formally audited.

## Limitations

- Which video formats open depends on the browser. MP4 and MOV are the safest choices.
- GIFs are limited to 256 colors, so smooth gradients may show grain.
- Long or detailed clips are reduced in size or frame rate to fit, and may fail to fit at all. Trim or crop them further.
