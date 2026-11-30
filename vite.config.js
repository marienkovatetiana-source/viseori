import { defineConfig } from 'vite';
import handlebars from 'vite-plugin-handlebars';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, 'src');
const seo = JSON.parse(fs.readFileSync(path.resolve(root, 'seo.json'), 'utf8'));

const pages = (dir = root) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'partials' ? [] : pages(file);
    return entry.name.endsWith('.html') && entry.name !== 'ui-kit.html' ? [file] : [];
  });

const SITE_URL = (process.env.SITE_URL || 'https://viseori.com').replace(/\/$/, '');
const pageUrl = (name) => `${SITE_URL}/ru/${name === 'index' ? '' : `${name}.html`}`;

const organization = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'VISEORI',
  description: seo.index.description,
  url: pageUrl('index'),
  logo: `${SITE_URL}/favicon-512.png`,
  image: `${SITE_URL}/og-image.jpg`,
  email: 'info@viseori.com',
  areaServed: ['UA', 'EU', 'US'],
});

function sitemap() {
  return {
    name: 'sitemap',
    closeBundle() {
      const out = path.resolve(import.meta.dirname, 'dist');
      const urls = Object.entries(seo)
        .filter(([, page]) => !page.noindex)
        .map(([name]) => `  <url><loc>${pageUrl(name)}</loc></url>`)
        .join('\n');
      fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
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
        return {
          seo: page,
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
