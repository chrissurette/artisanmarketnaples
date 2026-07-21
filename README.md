# The Artisan Market of Naples — Website

## Deploying to Netlify

This repo is Netlify-ready: `netlify.toml` publishes the static `public/` folder
(no build step). Connect the GitHub repo in Netlify and deploy — done.

**What works on Netlify (static):** the whole site — home, Experience page with
gallery + lightbox, all five event pages with demo sign-up forms, the map, the
hero video, and the old `/gallery.html` links (301-redirected to
`/experience.html`).

**What needs the Node server:** only the admin "current event photo" upload
(`/admin` login + `/api/admin-login` + `/api/current-event`). On Netlify the
"Happening Now" section simply stays hidden and the admin login shows a friendly
"not available on this host" message — a customer only ever sees a login page
they can't get past. To make it work in production later, either host the Express
server (Render/Railway) or port the API routes to Netlify Functions + Blobs.

Modern animated landing page + tiny admin backend for Naples' only indoor artisan market.

## Run it

```
npm install
npm start
```

Site: http://localhost:3000 (or set `PORT`).

## Private access gate (pre-launch)

The **entire site is currently behind a basic login screen** (`gate.html`) that
says "Private Access Only" — the password is the same as the admin password
(`ADMIN_PASSWORD`, default `artisan2026`). Logging in once unlocks the whole
site in that browser. With the Node server running the password is verified
server-side; on Netlify (static) it falls back to a SHA-256 check in the
browser — a light gate meant to keep the pre-launch site private, not
bank-grade security. Search engines won't index the site while gated.

**To open the site to the public at launch:** delete the one clearly-marked
`<!-- site gate -->` script line from the `<head>` of each HTML page in
`public/`, and delete `public/gate.html`. (If you change `ADMIN_PASSWORD`, the
static fallback hash in `gate.html` and the gate script lines must be updated
to the SHA-256 of the new password.)

## Admin — current event photo

- Go to **/admin** (also linked in the site footer). This is a **login page** — a customer who clicks through only ever sees this and can't get past it.
- Password: `artisan2026` by default — **change it** by setting the `ADMIN_PASSWORD` environment variable.
- After logging in you land on the **admin dashboard** (`/admin-dashboard.html`), where the tools live. Log-in state is per browser tab (cleared on close or via **Log out**).
- Upload a photo (+ optional title/caption) and it appears in the "Happening Now" section of the home page. Uploading again replaces it; the Remove button hides the section.
- Uploads are stored in `uploads/` (kept out of git).

## Adding real photos

Drop a market photo at `public/images/about.jpg` and it will automatically replace
the placeholder artwork in the About section (lazy-loaded with a fade-in).

## Structure

- `server.js` — Express server + admin-login and current-event APIs
- `public/index.html` — landing page
- `public/styles.css` — design system + scroll-reveal animations
- `public/script.js` — IntersectionObserver reveals, lazy images, lazy Google Map, counters
- `public/admin.html` — admin **login** page (the `/admin` gate)
- `public/admin-dashboard.html` — admin **dashboard** (upload tools, gated behind login)

## Business info used on the page

- 8793 Tamiami Trail E, Naples, FL 34113 · (239) 315-0418 · ArtisanMarketNaples@gmail.com
- Open Wednesday–Sunday
- Instagram [@theartisanmarketnaples](https://www.instagram.com/theartisanmarketnaples/) · [Facebook](https://www.facebook.com/p/The-Artisan-Market-of-Naples-61580423708221/)
- Vendor application: https://form.jotform.com/260964976050061
