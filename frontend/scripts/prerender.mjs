import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const ssrDir = path.resolve(__dirname, '../.ssr');
const templatePath = path.join(distDir, 'index.html');
const ssrEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-server.mjs')).href;
const fallbackEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href;

const PRERENDER_ROUTES = [
  '/',
  '/3-bhk',
  '/4-bhk',
  '/floor-plans',
  '/price-and-payment-plan',
  '/amenities',
  '/location',
  '/rera',
  '/faq',
  '/blog',
  '/thank-you',
];

function escapeAttr(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

async function run() {
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing built template at ${templatePath}`);
  }
  const template = fs.readFileSync(templatePath, 'utf8');

  let mod;
  if (fs.existsSync(path.join(ssrDir, 'entry-server.mjs'))) {
    mod = await import(ssrEntryUrl);
  } else {
    mod = await import(fallbackEntryUrl);
  }

  const { SEO_ROUTES, SITE_BASE_URL, renderRoute, buildRouteJsonLd } = mod;

  for (const route of PRERENDER_ROUTES) {
    const appHtml = renderRoute(route);
    const seo = SEO_ROUTES[route] || SEO_ROUTES['/'];
    const canonical = seo.canonical || `${SITE_BASE_URL}${route}`;
    const jsonLd = buildRouteJsonLd(route, seo.title, seo.description, canonical);

    let html = template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
    html = html.replace(
      '<!-- ROUTE_JSON_LD -->',
      `<script id="route-jsonld" type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
    );
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(seo.title)}</title>`);

    if (/<meta\s+name="description"/i.test(html)) {
      html = html.replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="description" content="${escapeAttr(seo.description)}" />`
      );
    } else {
      html = html.replace(
        '</head>',
        `  <meta name="description" content="${escapeAttr(seo.description)}" />\n</head>`
      );
    }

    if (/<link\s+rel="canonical"/i.test(html)) {
      html = html.replace(
        /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
        `<link rel="canonical" href="${escapeAttr(canonical)}" />`
      );
    } else {
      html = html.replace(
        '</head>',
        `  <link rel="canonical" href="${escapeAttr(canonical)}" />\n</head>`
      );
    }

    const outPath =
      route === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, route.replace(/^\//, ''), 'index.html');

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, 'utf8');

    const hasH1 = /<h1[\s>]/i.test(appHtml);
    const hasRera = appHtml.includes('WBRERA/P/KOL/2024/002211');
    const types = (jsonLd['@graph'] || []).map((g) => g['@type']);
    if (!hasH1 || !hasRera || !types.includes('WebPage') || !types.includes('BreadcrumbList')) {
      throw new Error(`Pre-render verification failed for ${route}: hasH1=${hasH1}, hasRera=${hasRera}, types=${types.join(',')}`);
    }
    console.log(`✅ Pre-rendered ${route} -> ${path.relative(distDir, outPath)} (H1: ${hasH1}, RERA: ${hasRera}, JSON-LD: [${types.join(', ')}])`);
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const sitemapRoutes = PRERENDER_ROUTES.filter((r) => r !== '/thank-you');
  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapRoutes.map((r) => {
      const loc = `${SITE_BASE_URL}${r === '/' ? '/' : r}`;
      const priority = r === '/' ? '1.0' : '0.8';
      return `  <url>\n    <loc>${escapeAttr(loc)}</loc>\n    <lastmod>${todayIso}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
    }),
    '</urlset>',
    '',
  ].join('\n');

  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.resolve(__dirname, '../public/sitemap.xml'), sitemapXml, 'utf8');
  console.log(`✅ Generated sitemap.xml with ${sitemapRoutes.length} URLs (lastmod: ${todayIso})`);

  fs.rmSync(ssrDir, { recursive: true, force: true });
}

run().catch((err) => {
  console.error('❌ Pre-render failed:', err);
  process.exit(1);
});
