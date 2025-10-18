# SwiftBite

A fast, minimal, highly interactive ordering website for a fast food restaurant. No frameworks, just modern HTML/CSS/JS for speed.

## Features
- Minimal, elegant UI with subtle animations
- Responsive layout across mobile, tablet, and desktop
- Category filters and search
- Add to cart with quantity controls
- Persistent cart via localStorage
- Drawer cart and modal checkout
- Light/dark theme toggle

## Getting started
Serve the static files with any web server. Examples:

```bash
# Python
python3 -m http.server 5173
# Node (if you have serve)
npx serve . -p 5173
```

Open `http://localhost:5173` in your browser.

## Structure
- `index.html`: Markup structure
- `styles.css`: Styles and animations
- `script.js`: Interactions and ordering flow
- `assets/logo.svg`: Brand logo

## Customizing
- Update menu items in `script.js` (`MENU` array)
- Tweak colors in `styles.css` using CSS variables
- Replace `assets/logo.svg` with your brand

## Notes
This is a front-end prototype; integrate with your backend for real orders and payments.
