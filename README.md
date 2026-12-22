# Video to GIF

Turns a video clip into a GIF entirely in the browser. No build step, no dependencies.

Files: `index.html`, `privacy.html`, `style.css`, `app.js` (interface), `gif.js` (GIF encoding), `consent.js` (analytics consent).

## Before publishing
1. Replace `YOUR-USERNAME` in the footer of both HTML files.
2. Fill in every `[BRACKETED]` item in `privacy.html`.
3. Optional: set `GA_ID` in `consent.js`.
4. Add a licence file if you want others to reuse the code.

## Accessibility
Built with WCAG 2.2 AA in mind: keyboard use, slider alternative to dragging, pausable output, reduced motion, light and dark themes. Not formally audited.
