import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');
const clustersDir = path.join(rootDir, 'godrej_blue_seo_clusters');
const metadataPath = path.join(clustersDir, 'articles_metadata.json');
const publisherConfigPath = path.resolve(__dirname, '../src/data/publisherConfig.json');
const outFullJson = path.resolve(__dirname, '../src/data/clustersFull.json');
const outIndexJson = path.resolve(__dirname, '../src/data/clustersIndex.json');
const outPublicJson = path.resolve(__dirname, '../public/assets/data/clusters.json');

function parseFrontMatter(raw) {
  if (!raw.startsWith('---')) return { data: {}, body: raw };
  const endIdx = raw.indexOf('\n---', 3);
  if (endIdx === -1) return { data: {}, body: raw };

  const fmBlock = raw.slice(3, endIdx).trim();
  const body = raw.slice(endIdx + 4).trim();
  const data = {};

  for (const line of fmBlock.split(/\r?\n/)) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    const val = line.slice(colonIdx + 1).trim().replace(/^["']|["']$/g, '');
    data[key] = val;
  }
  return { data, body };
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInline(text) {
  let html = escapeHtml(text);
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const cleanUrl = url.trim();
    if (/^https?:\/\//i.test(cleanUrl)) {
      return `<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    }
    return `<a href="${cleanUrl}">${label}</a>`;
  });
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return html;
}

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

function markdownToHtml(md) {
  const lines = md.split(/\r?\n/);
  const out = [];
  let i = 0;
  let skippedFirstH1 = false;
  let skippedTopDisclaimer = false;

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      i++;
      continue;
    }

    if (!skippedFirstH1 && /^#\s+/.test(trimmed)) {
      skippedFirstH1 = true;
      i++;
      continue;
    }

    // Skip the inline blockquote disclaimer since the template renders the required disclaimer banner
    if (!skippedTopDisclaimer && /^>\s*\*\*Disclaimer:/i.test(trimmed)) {
      skippedTopDisclaimer = true;
      i++;
      continue;
    }

    if (trimmed === '---') {
      out.push('<hr class="my-4" />');
      i++;
      continue;
    }

    if (/^###\s+/.test(trimmed)) {
      out.push(`<h3 class="h5 fw-bold mt-4 mb-2" style="color:#001f4d;">${formatInline(trimmed.replace(/^###\s+/, ''))}</h3>`);
      i++;
      continue;
    }

    if (/^##\s+/.test(trimmed)) {
      out.push(`<h2 class="h4 fw-bold mt-4 mb-3" style="color:#001f4d;">${formatInline(trimmed.replace(/^##\s+/, ''))}</h2>`);
      i++;
      continue;
    }

    if (trimmed.startsWith('|') && i + 1 < lines.length && /^\|[\s\-:|]+\|$/.test(lines[i + 1].trim())) {
      const headers = trimmed.slice(1, -1).split('|').map((c) => c.trim());
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(lines[i].trim().slice(1, -1).split('|').map((c) => c.trim()));
        i++;
      }
      out.push(
        '<div class="table-responsive my-3"><table class="table table-bordered table-striped table-sm align-middle mb-0">' +
          '<thead class="table-light"><tr>' +
          headers.map((h) => `<th>${formatInline(h)}</th>`).join('') +
          '</tr></thead><tbody>' +
          rows.map((r) => '<tr>' + r.map((c) => `<td>${formatInline(c)}</td>`).join('') + '</tr>').join('') +
          '</tbody></table></div>'
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      out.push('<ol class="mb-3">' + items.map((it) => `<li class="mb-1">${formatInline(it)}</li>`).join('') + '</ol>');
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      out.push('<ul class="mb-3">' + items.map((it) => `<li class="mb-1">${formatInline(it)}</li>`).join('') + '</ul>');
      continue;
    }

    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      lines[i].trim() !== '---' &&
      !/^#{1,3}\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('|') &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    out.push(`<p class="mb-3">${formatInline(paraLines.join(' '))}</p>`);
  }

  return out.join('\n');
}

export function buildClusters() {
  const cfg = JSON.parse(fs.readFileSync(publisherConfigPath, 'utf8'));
  const siteUrl = (cfg.websiteUrl || 'https://godrejblue.co').replace(/\/+$/, '');
  const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));

  const fullArticles = metadata.map((item, idx) => {
    const filePath = path.join(clustersDir, item.file_relative);
    const raw = fs.readFileSync(filePath, 'utf8');
    const { data, body } = parseFrontMatter(raw);

    const slug = data.slug || item.slug;
    const rawCanonical = data.canonical || `${siteUrl}/godrej-blue/${slug}/`;
    const canonical = rawCanonical.replace('https://yourdomain.com', siteUrl);

    return {
      id: idx + 1,
      title: data.title || item.title,
      slug,
      target_keyword: data.target_keyword || item.target_keyword || '',
      meta_description: data.meta_description || item.meta_description || '',
      cluster: data.cluster || item.cluster,
      category: data.category || item.category || 'Guide',
      date: data.date || '2026-12-07',
      rera_id: data.rera_id || 'WBRERA/P/KOL/2024/002211',
      canonical,
      faqs: extractFaqs(body),
      contentHtml: markdownToHtml(body),
    };
  });

  const indexArticles = fullArticles.map(({ contentHtml, faqs, ...meta }) => meta);

  fs.mkdirSync(path.dirname(outFullJson), { recursive: true });
  fs.writeFileSync(outFullJson, JSON.stringify(fullArticles, null, 2), 'utf8');
  fs.writeFileSync(outIndexJson, JSON.stringify(indexArticles, null, 2), 'utf8');

  fs.mkdirSync(path.dirname(outPublicJson), { recursive: true });
  fs.writeFileSync(outPublicJson, JSON.stringify(fullArticles, null, 2), 'utf8');

  console.log(`📚 [SEO Clusters] Built ${fullArticles.length} cluster articles across 6 clusters.`);
  return fullArticles;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildClusters();
}
