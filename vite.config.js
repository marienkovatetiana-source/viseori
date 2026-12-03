import { defineConfig } from 'vite';
import handlebars from 'vite-plugin-handlebars';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, 'src');
const readJson = (file) => JSON.parse(fs.readFileSync(path.resolve(root, file), 'utf8'));
const LANGS = ['ru', 'en'];
const DEFAULT_LANG = 'en';

const mergeCase = (item, text) => ({
  ...item,
  ...text,
  cover: { ...item.cover, ...text.cover },
  hero: item.hero && { ...item.hero, ...text.hero },
});

const casesRu = readJson('cases.json');
const casesEn = readJson('cases.en.json');
const seoRu = readJson('seo.json');
const seoEn = readJson('seo.en.json');

const localize = (lang, cases, pageSeo) => ({
  t: readJson(`i18n/${lang}.json`),
  cases,
  seo: {
    ...pageSeo,
    ...Object.fromEntries(
      cases.map((item) => [`case-${item.slug}`, { title: item.seoTitle, description: item.description, nav: 'cases' }]),
    ),
  },
});

const content = {
  ru: localize('ru', casesRu, seoRu),
  en: localize(
    'en',
    casesRu.map((item) => mergeCase(item, casesEn[item.slug])),
    Object.fromEntries(Object.entries(seoRu).map(([name, page]) => [name, { ...page, ...seoEn[name] }])),
  ),
};

const pages = (dir = root) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'partials' ? [] : pages(file);
    return entry.name.endsWith('.html') && entry.name !== 'ui-kit.html' ? [file] : [];
  });

const SITE_URL = (process.env.SITE_URL || 'https://viseori.vercel.app').replace(/\/$/, '');
const pagePath = (lang, name) => `/${lang}/${name === 'index' ? '' : `${name}.html`}`;
const pageUrl = (lang, name) => `${SITE_URL}${pagePath(lang, name)}`;
const byLang = (value) => Object.fromEntries(LANGS.map((lang) => [lang, value(lang)]));

const organization = (lang) =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'VISEORI',
    description: content[lang].seo.index.description,
    url: pageUrl(lang, 'index'),
    logo: `${SITE_URL}/favicon-512.png`,
    image: `${SITE_URL}/og-image.jpg`,
    areaServed: ['UA', 'EU', 'US'],
  });

const sitemapEntry = (lang, name) => {
  const alternates = [...LANGS.map((code) => [code, code]), ['x-default', DEFAULT_LANG]]
    .map(([hreflang, code]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${pageUrl(code, name)}"/>`)
    .join('\n');
  return `  <url>\n    <loc>${pageUrl(lang, name)}</loc>\n${alternates}\n  </url>`;
};

function sitemap() {
  let out;
  return {
    name: 'sitemap',
    configResolved(config) {
      out = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const urls = LANGS.flatMap((lang) =>
        Object.entries(content[lang].seo)
          .filter(([, page]) => !page.noindex)
          .map(([name]) => sitemapEntry(lang, name)),
      ).join('\n');
      fs.writeFileSync(
        path.join(out, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
      );
      fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
    },
  };
}

export default defineConfig({
  root,
  envDir: import.meta.dirname,
  appType: 'mpa',
  publicDir: path.resolve(import.meta.dirname, 'public'),
  plugins: [
    handlebars({
      partialDirectory: path.resolve(root, 'partials'),
      context(file) {
        const lang = LANGS.find((code) => file.startsWith(`/${code}/`)) || DEFAULT_LANG;
        const name = path.basename(file, '.html');
        const { t, cases, seo } = content[lang];
        const page = seo[name] || seo.index;
        const index = cases.findIndex((item) => `case-${item.slug}` === name);
        return {
          t,
          lang,
          isRu: lang === 'ru',
          isEn: lang === 'en',
          base: `/${lang}`,
          paths: byLang((code) => pagePath(code, name)),
          alternates: byLang((code) => pageUrl(code, name)),
          altLocale: content[lang === 'ru' ? 'en' : 'ru'].t.meta.ogLocale,
          seo: page,
          cases,
          case: cases[index],
          next: cases[(index + 1) % cases.length],
          active: page.nav ? { [page.nav]: true } : {},
          siteUrl: SITE_URL,
          url: pageUrl(lang, name),
          schema: name === 'index' ? organization(lang) : '',
        };
      },
    }),
    sitemap(),
  ],
  server: { port: 5180 },
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist'),
    emptyOutDir: true,
    rollupOptions: { input: pages() },
  },
});
