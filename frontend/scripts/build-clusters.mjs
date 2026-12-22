import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';
import { marked } from 'marked';
import { injectContextualLinks } from './internalLinker.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');
const clustersDir = path.join(rootDir, 'content', 'godrej-blue-blogs');
const metadataPath = path.join(clustersDir, 'articles_metadata.json');
const publisherConfigPath = path.resolve(__dirname, '../src/data/publisherConfig.json');
const outFullJson = path.resolve(__dirname, '../src/data/clustersFull.json');
const outIndexJson = path.resolve(__dirname, '../src/data/clustersIndex.json');
const outPublicJson = path.resolve(__dirname, '../public/assets/data/clusters.json');

marked.setOptions({
  gfm: true,
  breaks: false,
});

function extractFaqs(body) {
  const faqMatch = body.match(/##\s+Frequently Asked Questions([\s\S]*)$/i);
  if (!faqMatch) return [];
  const faqSection = faqMatch[1];
  const faqs = [];
  const regex = /\*\*([^*?\n]+\??)\*\*\s*\r?\n([^\n#][^\r\n]*(?:\r?\n(?!\*\*)[^\n#][^\r\n]*)*)/g;
  let m;
  while ((m = regex.exec(faqSection)) !== null) {
    const q = m[1].trim();
    const a = m[2].replace(/\s+/g, ' ').trim();
    if (q && a) faqs.push({ question: q, answer: a });
  }
  return faqs;
}

function renderGfmBody(body) {
  // Remove leading # H1 and top blockquote disclaimer so the React template renders one <h1> and the mandated banner
  const cleaned = body
    .replace(/^\s*#\s+[^\r\n]+\r?\n+/, '')
    .replace(/^\s*>\s*\*\*Disclaimer:[^\r\n]+\r?\n+/, '');

  let html = marked.parse(cleaned);
  html = html
    .replace(/<table>/g, '<div class="table-responsive my-3"><table class="table table-bordered table-striped table-sm align-middle mb-0">')
    .replace(/<\/table>/g, '</table></div>')
    .replace(/<blockquote>/g, '<blockquote class="blockquote border-start border-4 border-primary ps-3 py-1 bg-light rounded-end small">');
  return html;
}

export function buildClusters() {
  const cfg = JSON.parse(fs.readFileSync(publisherConfigPath, 'utf8'));
  const siteUrl = (cfg.websiteUrl || 'https://godrejblue.co').replace(/\/+$/, '');
  const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));

  const minWords = Number(cfg.minIndexableWordCount || 220);

  let totalClusterLinks = 0;
  const fullArticles = metadata.map((item, idx) => {
    const filePath = path.join(clustersDir, item.file_relative);
    const raw = fs.readFileSync(filePath, 'utf8');
    const lastmod = fs.statSync(filePath).mtime.toISOString().slice(0, 10);
    const { data, content } = matter(raw);

    const slug = data.slug || item.slug;
    // Standardize canonical WITHOUT trailing slash to match sitemap.xml and React routes
    const canonical = `${siteUrl}/godrej-blue/${slug}`;
    const renderedHtml = renderGfmBody(content);
    const plainWordCount = renderedHtml.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
    const { html: linkedHtml, linksAdded } = injectContextualLinks(renderedHtml);
    totalClusterLinks += linksAdded;

    return {
      id: idx + 1,
      title: data.title || item.title,
      slug,
      target_keyword: data.target_keyword || item.target_keyword || '',
      meta_description: data.meta_description || item.meta_description || '',
      cluster: data.cluster || item.cluster,
      category: data.category || item.category || 'Guide',
      date: data.date || '2026-12-07',
      lastmod,
      rera_id: data.rera_id || 'WBRERA/P/KOL/2024/002211',
      canonical,
      wordCount: plainWordCount,
      isThinStub: plainWordCount < minWords,
      faqs: extractFaqs(content),
      contentHtml: linkedHtml,
    };
  });

  const indexArticles = fullArticles.map(({ contentHtml, faqs, ...meta }) => meta);

  fs.mkdirSync(path.dirname(outFullJson), { recursive: true });
  fs.writeFileSync(outFullJson, JSON.stringify(fullArticles, null, 2), 'utf8');
  fs.writeFileSync(outIndexJson, JSON.stringify(indexArticles, null, 2), 'utf8');

  fs.mkdirSync(path.dirname(outPublicJson), { recursive: true });
  fs.writeFileSync(outPublicJson, JSON.stringify(fullArticles, null, 2), 'utf8');

  console.log(`📚 [SEO Clusters] Built ${fullArticles.length} GFM cluster articles from content/godrej-blue-blogs/ (Contextual Links Added: ${totalClusterLinks}).`);
  return fullArticles;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildClusters();
}
