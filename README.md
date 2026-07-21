# The Artisan Market of Naples — Website

## Deploying to Netlify

This repo is Netlify-ready: `netlify.toml` publishes the static `public/` folder
(no build step). Connect the GitHub repo in Netlify and deploy — done.

**What works on Netlify (static):** the whole site — home, Experience page with
gallery + lightbox, all five event pages with demo sign-up forms, the map, the
hero video, and the old `/gallery.html` links (301-redirected to
`/experience.html`).

**What needs the Node server:** only the admin "current event photo" upload
(`/admin` + `/api/current-event`). On Netlify the "Happening Now" section simply
stays hidden and the admin form shows a friendly error — nothing breaks. To make
it work in production later, either host the Express server (Render/Railway) or
port the two API routes to Netlify Functions + Blobs.

Modern animated landing page + tiny admin backend for Naples' only indoor artisan market.

## Run it

```
npm install
npm start
```

Site: http://localhost:3000 (or set `PORT`).

## Admin — current event photo

- Go to **/admin** (also linked in the site footer).
- Password: `artisan2026` by default — **change it** by setting the `ADMIN_PASSWORD` environment variable.
- Upload a photo (+ optional title/caption) and it appears in the "Happening Now" section of the home page. Uploading again replaces it; the Remove button hides the section.
- Uploads are stored in `uploads/` (kept out of git).

## Adding real photos

Drop a market photo at `public/images/about.jpg` and it will automatically replace
the placeholder artwork in the About section (lazy-loaded with a fade-in).

## Structure

- `server.js` — Express server + current-event upload API
- `public/index.html` — landing page
- `public/styles.css` — design system + scroll-reveal animations
- `public/script.js` — IntersectionObserver reveals, lazy images, lazy Google Map, counters
- `public/admin.html` — admin upload page

## Business info used on the page

- 8793 Tamiami Trail E, Naples, FL 34113 · (239) 315-0418 · ArtisanMarketNaples@gmail.com
- Open Wednesday–Sunday
- Instagram [@theartisanmarketnaples](https://www.instagram.com/theartisanmarketnaples/) · [Facebook](https://www.facebook.com/p/The-Artisan-Market-of-Naples-61580423708221/)
- Vendor application: https://form.jotform.com/260964976050061
