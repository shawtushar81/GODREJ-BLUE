import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const ssrDir = path.resolve(__dirname, '../.ssr');
const templatePath = path.join(distDir, 'index.html');
const ssrEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-server.mjs')).href;
const fallbackEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href;

const STATIC_ROUTES = [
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
  '/godrej-blue',
  '/contact',
  '/thank-you',
];

function escapeAttr(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function setMetaInHtml(html, attrName, attrVal, content) {
  const regex = new RegExp(`<meta\\s+${attrName}="${attrVal}"\\s+content="[^"]*"\\s*\\/?>`, 'i');
  const tag = `<meta ${attrName}="${attrVal}" content="${escapeAttr(content)}" />`;
  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace('</head>', `  ${tag}\n</head>`);
}

function injectHeadTags(template, { appHtml, title, description, canonical, ogType, ogImage, jsonLd }) {
  const resolvedImage = ogImage || 'https://godrejblue.co/assets/blue_image/godrej-blue-banner02.webp';
  let html = template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  html = html.replace(
    '<!-- ROUTE_JSON_LD -->',
    `<script id="route-jsonld" type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
  );
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(title)}</title>`);
  html = setMetaInHtml(html, 'name', 'description', description);
  html = setMetaInHtml(html, 'property', 'og:title', title);
  html = setMetaInHtml(html, 'property', 'og:description', description);
  html = setMetaInHtml(html, 'property', 'og:type', ogType);
  html = setMetaInHtml(html, 'property', 'og:url', canonical);
  html = setMetaInHtml(html, 'property', 'og:site_name', 'Godrej Blue New Alipore');
  html = setMetaInHtml(html, 'property', 'og:image', resolvedImage);
  html = setMetaInHtml(html, 'name', 'twitter:card', 'summary_large_image');
  html = setMetaInHtml(html, 'name', 'twitter:title', title);
  html = setMetaInHtml(html, 'name', 'twitter:description', description);
  html = setMetaInHtml(html, 'name', 'twitter:image', resolvedImage);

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
  return html;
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

  const {
    SEO_ROUTES,
    SITE_BASE_URL,
    renderRoute,
    buildRouteJsonLd,
    buildBlogPostJsonLd,
    buildClusterArticleJsonLd,
    publishedBlogs,
    clustersFull,
  } = mod;

  const renderedRoutes = [];

  for (const route of STATIC_ROUTES) {
    const appHtml = renderRoute(route);
    const seo = SEO_ROUTES[route] || SEO_ROUTES['/'];
    const canonical = seo.canonical || `${SITE_BASE_URL}${route}`;
    const jsonLd = buildRouteJsonLd(route, seo.title, seo.description, canonical);

    const html = injectHeadTags(template, {
      appHtml,
      title: seo.title,
      description: seo.description,
      canonical,
      ogType: 'website',
      jsonLd,
    });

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
      throw new Error(`Pre-render verification failed for ${route}`);
    }
    renderedRoutes.push(route);
    console.log(`✅ Pre-rendered ${route} -> ${path.relative(distDir, outPath)} (H1: ${hasH1}, RERA: ${hasRera})`);
  }

  // Pre-render published blog posts only
  for (const post of publishedBlogs) {
    const route = `/blog/${post.slug}`;
    const appHtml = renderRoute(route);
    const canonical = `${SITE_BASE_URL}${route}`;
    const title = post.meta_title || post.title;
    const description = post.meta_description || post.summary || '';
    const jsonLd = buildBlogPostJsonLd(post, canonical);

    let html = injectHeadTags(template, {
      appHtml,
      title,
      description,
      canonical,
      ogType: 'article',
      jsonLd,
    });
    const safePostJson = JSON.stringify(post).replace(/</g, '\\u003c');
    html = html.replace(
      '</body>',
      `  <script id="__BLOG_POST_DATA__" type="application/json">${safePostJson}</script>\n</body>`
    );

    const outPath = path.join(distDir, 'blog', post.slug, 'index.html');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, 'utf8');

    const hasH1 = /<h1[\s>]/i.test(appHtml);
    const hasRera = appHtml.includes('WBRERA/P/KOL/2024/002211');
    if (!hasH1 || !hasRera) {
      throw new Error(`Blog pre-render verification failed for ${route}`);
    }
    renderedRoutes.push(route);
    console.log(`✅ Pre-rendered ${route} (publish_date: ${post.publish_date})`);
  }

  // Pre-render all 50 SEO cluster articles at /godrej-blue/<slug>
  for (const article of clustersFull) {
    const route = `/godrej-blue/${article.slug}`;
    const appHtml = renderRoute(route);
    const canonical = article.canonical || `${SITE_BASE_URL}${route}/`;
    const jsonLd = buildClusterArticleJsonLd(article, canonical);

    let html = injectHeadTags(template, {
      appHtml,
      title: article.title,
      description: article.meta_description,
      canonical,
      ogType: 'article',
      jsonLd,
    });
    const safeClusterJson = JSON.stringify(article).replace(/</g, '\\u003c');
    html = html.replace(
      '</body>',
      `  <script id="__CLUSTER_POST_DATA__" type="application/json">${safeClusterJson}</script>\n</body>`
    );

    const outPath = path.join(distDir, 'godrej-blue', article.slug, 'index.html');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, 'utf8');

    const hasH1 = /<h1[\s>]/i.test(appHtml);
    const hasRera = appHtml.includes('WBRERA/P/KOL/2024/002211');
    if (!hasH1 || !hasRera) {
      throw new Error(`Cluster pre-render verification failed for ${route}`);
    }
    renderedRoutes.push(route);
  }
  console.log(`✅ Pre-rendered ${clustersFull.length} cluster pages under /godrej-blue/<slug>`);

  // Compute per-route <lastmod> from source file modification times
  const srcDir = path.resolve(__dirname, '../src');
  const mtimeOf = (relPath) => {
    try {
      return fs.statSync(path.join(srcDir, relPath)).mtime.toISOString().slice(0, 10);
    } catch {
      return new Date().toISOString().slice(0, 10);
    }
  };
  const projectMtime = mtimeOf('data/project.json');
  const homeMtime = [mtimeOf('pages/HomePage.jsx'), projectMtime].sort().pop();
  const sectionsMtime = [mtimeOf('pages/ProjectSectionPages.jsx'), projectMtime].sort().pop();
  const blogIndexMtime = mtimeOf('pages/BlogPages.jsx');
  const clusterIndexMtime = mtimeOf('pages/ClusterPages.jsx');

  const routeLastmod = new Map([
    ['/', homeMtime],
    ['/3-bhk', sectionsMtime],
    ['/4-bhk', sectionsMtime],
    ['/floor-plans', sectionsMtime],
    ['/price-and-payment-plan', sectionsMtime],
    ['/amenities', sectionsMtime],
    ['/location', sectionsMtime],
    ['/rera', sectionsMtime],
    ['/faq', sectionsMtime],
    ['/contact', sectionsMtime],
    ['/blog', blogIndexMtime],
    ['/godrej-blue', clusterIndexMtime],
  ]);
  for (const post of publishedBlogs) {
    routeLastmod.set(`/blog/${post.slug}`, post.lastmod || post.date || blogIndexMtime);
  }
  for (const article of clustersFull) {
    routeLastmod.set(`/godrej-blue/${article.slug}`, article.lastmod || article.date || clusterIndexMtime);
  }

  // Generate sitemap-godrej-blue.xml
  const todayIso = new Date().toISOString().slice(0, 10);
  const clusterSitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...clustersFull.map((a) => {
      const loc = a.canonical || `${SITE_BASE_URL}/godrej-blue/${a.slug}/`;
      const lastmod = a.lastmod || a.date || todayIso;
      return `  <url>\n    <loc>${escapeAttr(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`;
    }),
    '</urlset>',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(distDir, 'sitemap-godrej-blue.xml'), clusterSitemapXml, 'utf8');
  fs.writeFileSync(path.resolve(__dirname, '../public/sitemap-godrej-blue.xml'), clusterSitemapXml, 'utf8');
  console.log(`✅ Generated sitemap-godrej-blue.xml with ${clustersFull.length} URLs`);

  // Generate static 404.html for unpublished/unknown blog slugs
  const notFoundHtml = injectHeadTags(template, {
    appHtml: renderRoute('/blog/__not_found__'),
    title: '404 - Page Not Found | Godrej Blue',
    description: 'The requested page could not be found.',
    canonical: `${SITE_BASE_URL}/blog`,
    ogType: 'website',
    jsonLd: buildRouteJsonLd('/blog', '404 - Page Not Found', 'The requested page could not be found.'),
  });
  fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf8');

  const sitemapRoutes = renderedRoutes.filter((r) => r !== '/thank-you');
  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapRoutes.map((r) => {
      const loc = `${SITE_BASE_URL}${r === '/' ? '/' : r}`;
      const priority = r === '/' ? '1.0' : r.startsWith('/blog/') ? '0.7' : '0.8';
      const lastmod = routeLastmod.get(r) || todayIso;
      return `  <url>\n    <loc>${escapeAttr(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
    }),
    '</urlset>',
    '',
  ].join('\n');

  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.resolve(__dirname, '../public/sitemap.xml'), sitemapXml, 'utf8');
  console.log(`✅ Generated sitemap.xml with ${sitemapRoutes.length} URLs (per-file lastmod)`);

  fs.rmSync(ssrDir, { recursive: true, force: true });
}

run().catch((err) => {
  console.error('❌ Pre-render failed:', err);
  process.exit(1);
});
