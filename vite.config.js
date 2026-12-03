import { defineConfig } from 'vite';
import handlebars from 'vite-plugin-handlebars';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, 'src');
const readJson = (file) => JSON.parse(fs.readFileSync(path.resolve(root, file), 'utf8'));
const cases = readJson('cases.json');
const seo = {
  ...readJson('seo.json'),
  ...Object.fromEntries(
    cases.map((item) => [`case-${item.slug}`, { title: item.seoTitle, description: item.description, nav: 'cases' }]),
  ),
};

const pages = (dir = root) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'partials' ? [] : pages(file);
    return entry.name.endsWith('.html') && entry.name !== 'ui-kit.html' ? [file] : [];
  });

const SITE_URL = (process.env.SITE_URL || 'https://viseori.vercel.app').replace(/\/$/, '');
const pageUrl = (name) => `${SITE_URL}/ru/${name === 'index' ? '' : `${name}.html`}`;

const organization = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'VISEORI',
  description: seo.index.description,
  url: pageUrl('index'),
  logo: `${SITE_URL}/favicon-512.png`,
  image: `${SITE_URL}/og-image.jpg`,
  areaServed: ['UA', 'EU', 'US'],
});

function sitemap() {
  let out;
  return {
    name: 'sitemap',
    configResolved(config) {
      out = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const urls = Object.entries(seo)
        .filter(([, page]) => !page.noindex)
        .map(([name]) => `  <url><loc>${pageUrl(name)}</loc></url>`)
        .join('\n');
      fs.writeFileSync(
        path.join(out, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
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
      context(pagePath) {
        const name = path.basename(pagePath, '.html');
        const page = seo[name] || seo.index;
        const index = cases.findIndex((item) => `case-${item.slug}` === name);
        return {
          seo: page,
          cases,
          case: cases[index],
          next: cases[(index + 1) % cases.length],
          active: page.nav ? { [page.nav]: true } : {},
          siteUrl: SITE_URL,
          url: pageUrl(name),
          schema: name === 'index' ? organization : '',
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
