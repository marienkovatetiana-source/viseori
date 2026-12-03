# VISEORI

Multi-page website for a digital agency (Russian version). Vite, Handlebars partials,
plain CSS with custom properties and vanilla JavaScript.

## Run

```bash
npm install
npm run dev      # http://localhost:5180/ru/
npm run build    # static site in dist/
```

## Structure

- `src/ru/` — pages, `src/404.html` — error page
- `src/partials/` — shared blocks: head, header, footer, lead form, cookie banner
- `src/css/` — design tokens (`tokens.css`), components and page styles
- `src/js/` — menu, form, filters, accordions, scroll animation
- `src/seo.json` — title and description of every page
- `src/cases.json` — content of the case pages (`src/ru/case-*.html`)

## Before publishing

- set the site address for canonical links and the sitemap: `SITE_URL=https://… npm run build`
- to turn analytics on, copy `.env.example` to `.env` and fill in `VITE_GTM_ID`
- the lead form is a demo and does not send anything yet
