# VISEORI

Multi-page website for a digital agency (Russian version). Vite, Handlebars partials,
plain CSS with custom properties and vanilla JavaScript.

**Live site:** https://viseori.vercel.app/ru/

Some of the content is demo material, replaced to comply with NDA.

![VISEORI home page](screenshots/home.jpg)

## Run

```bash
npm install
npm run dev      # http://localhost:5180/ru/
npm run build    # static site in dist/
npm run lint     # ESLint
npm run format   # Prettier
```

## Structure

- `src/ru/` — pages, `src/404.html` — error page
- `src/partials/` — shared blocks: head, header, footer, contact block, cookie banner
- `src/css/` — design tokens (`tokens.css`), components and page styles
- `src/js/` — menu, filters, accordions, scroll animation
- `src/seo.json` — title and description of every page
- `src/cases.json` — content of the case cards and case pages (`src/ru/case-*.html`)

## Before publishing

- when the site moves to another domain, set it for canonical links and the sitemap:
  `SITE_URL=https://… npm run build`
- to turn analytics on, copy `.env.example` to `.env` and fill in `VITE_GTM_ID`
- Telegram buttons are placeholders (`href="#"`)
