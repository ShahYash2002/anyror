# Document Asset Fetcher - Static Web Application

A lightweight, high-performance static React web application for fetching and viewing AnyRoR land document records by DTV Code and record range.

## Features
- **100% Client-Side / Static**: No server, database, or backend proxy required. Can be hosted on any static hosting platform (GitHub Pages, Vercel, Netlify, Cloudflare Pages, AWS S3).
- **Dynamic Taluka & Village Selection**: Includes all 11 Talukas and villages of District 01 (Kutch) with live Gujarati names.
- **Real-Time DTV Code Calculation**: Automatically generates 7-digit code (`01` + Taluka Code + Village Code).
- **Sharable URLs**: One-click "Share" copies direct URL with prefilled parameters or path.
- **Minimal Clean Image Listing**: Displays full-screen width image viewer matching the original layout.
- **Progressive Lazy Loading**: Uses `IntersectionObserver` with 50px viewport buffer to fetch images on-demand, preventing server load.
- **Print Friendly**: Built-in `@media print` styles hide navigation/forms and show clean `nondh <id>` captions below each record on printed pages.

## Development
```bash
cd frontend
npm install
npm run dev
```

## Production Build
```bash
npm run build
```
The static output is generated in `frontend/dist/`. Simply upload `dist/` to any static web server or host.
