# VISEORI

Multi-page website for a digital agency in English and Russian. Vite, Handlebars partials,
plain CSS with custom properties and vanilla JavaScript.

**Live site:** https://viseori.vercel.app/en/ · [Russian version](https://viseori.vercel.app/ru/)

Some of the content is demo material, replaced to comply with NDA.

![VISEORI home page](screenshots/home.jpg)

Lighthouse 13 (live site, 7 pages, mobile and desktop): Performance 100, Best Practices 100,
SEO 100, Accessibility 96–100.

## Run

```bash
npm install
npm run dev      # http://localhost:5180/en/ and /ru/
npm run build    # static site in dist/
npm run lint     # ESLint
npm run format   # Prettier
```

## Structure

- `src/en/`, `src/ru/` — pages; `src/404.html` — default error page
- `src/partials/` — shared blocks: head, header, footer, contact block, request form, cookie banner
- `src/i18n/` — texts of the shared blocks for each language
- `src/css/` — design tokens (`tokens.css`), components and page styles
- `src/js/` — menu, form validation, filters, accordions, scroll animation
- `src/seo.json`, `src/seo.en.json` — title and description of every page
- `src/cases.json` — case cards and case pages (`case-*.html`); `src/cases.en.json` — their English texts

## Before publishing

- when the site moves to another domain, set it for canonical links and the sitemap:
  `SITE_URL=https://… npm run build`
- to turn analytics on, copy `.env.example` to `.env` and fill in `VITE_GTM_ID`
- the request form is a demo: it validates the fields and opens the thank-you page, but sends nothing
- Telegram links open telegram.org; point them to the business account or bot
