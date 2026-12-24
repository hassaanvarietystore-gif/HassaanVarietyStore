# HASSAAN-VARIETY-STORE
🛒 A modern, responsive e-commerce web application for Hassaan Variety Store. Features a highly optimized splash screen, customized branding, and a clean user interface tailored for seamless desktop and mobile browsing.

## ⚡ Instant image loading
- **Service worker (`sw.js`)** serves every image **cache-first**, so images load instantly on repeat visits.
- **Background cache warming**: all 86 site images (listed in `image-manifest.json`) are downloaded into the cache in the background after the first page load, so *every* page (Products, Gallery, …) renders instantly even on its first visit.
- **Preload/preconnect hints** in each page `<head>` start the logo, hero background, and first image downloading immediately.
- **`fetchpriority="high"`** on above-the-fold images; **`loading="lazy"`** on below-the-fold images so the first screen never waits.
- The splash loader now reveals the page only once eager images are ready (min 0.7s, max 3.2s), so the site appears with images already in place.

> Note: images are hosted on i.ibb.co (external). To make them 100% local/instant even on a very first visit, download them into an `images/` folder and update the URLs — the service worker will then cache them the same way.
