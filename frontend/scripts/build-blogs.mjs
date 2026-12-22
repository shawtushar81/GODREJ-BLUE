import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { injectContextualLinks } from './internalLinker.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');
const blogsSourceDir = path.join(rootDir, 'kolkata-38-blogs', 'godrej-blue-blogs', 'blogs');
const publisherConfigPath = path.resolve(__dirname, '../src/data/publisherConfig.json');
const existingBlogsPath = path.resolve(__dirname, '../src/data/existingBlogs.json');
const outPublishedJson = path.resolve(__dirname, '../src/data/publishedBlogs.json');
const outIndexJson = path.resolve(__dirname, '../src/data/blogsIndex.json');
const outPublicJson = path.resolve(__dirname, '../public/assets/data/blogs.json');

export function getTodayIST() {
  if (process.env.BLOG_PUBLISH_DATE && /^\d{4}-\d{2}-\d{2}$/.test(process.env.BLOG_PUBLISH_DATE.trim())) {
    return process.env.BLOG_PUBLISH_DATE.trim();
  }
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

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
    let val = line.slice(colonIdx + 1).trim();
    if (val.startsWith('[') && val.endsWith(']')) {
      data[key] = val
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    } else {
      data[key] = val.replace(/^["']|["']$/g, '');
    }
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

function formatInline(text, publishedSlugs) {
  let html = escapeHtml(text);
  // Markdown links: [label](url)
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const cleanUrl = url.trim();
    if (cleanUrl.startsWith('/blog/')) {
      const targetSlug = cleanUrl.slice('/blog/'.length).replace(/\/+$/, '');
      if (!publishedSlugs.has(targetSlug)) {
        return label;
      }
    }
    const isExternal = /^https?:\/\//i.test(cleanUrl);
    if (isExternal) {
      return `<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    }
    return `<a href="${cleanUrl}">${label}</a>`;
  });
  // Bold & italic
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return html;
}

function markdownToHtml(md, publishedSlugs) {
  const lines = md.split(/\r?\n/);
  const out = [];
  let i = 0;
  let skippedFirstH1 = false;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Skip the leading markdown # H1 because the page template renders the single <h1>
    if (!skippedFirstH1 && /^#\s+/.test(trimmed)) {
      skippedFirstH1 = true;
      i++;
      continue;
    }

    if (trimmed === '---') {
      out.push('<hr class="my-4" />');
      i++;
      continue;
    }

    if (/^###\s+/.test(trimmed)) {
      out.push(`<h3 class="h5 fw-bold mt-4 mb-2" style="color:#001f4d;">${formatInline(trimmed.replace(/^###\s+/, ''), publishedSlugs)}</h3>`);
      i++;
      continue;
    }

    if (/^##\s+/.test(trimmed)) {
      out.push(`<h2 class="h4 fw-bold mt-4 mb-3" style="color:#001f4d;">${formatInline(trimmed.replace(/^##\s+/, ''), publishedSlugs)}</h2>`);
      i++;
      continue;
    }

    // Markdown table
    if (trimmed.startsWith('|') && i + 1 < lines.length && /^\|[\s\-:|]+\|$/.test(lines[i + 1].trim())) {
      const headers = trimmed
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());
      i += 2; // skip header & separator
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const cols = lines[i]
          .trim()
          .slice(1, -1)
          .split('|')
          .map((c) => c.trim());
        rows.push(cols);
        i++;
      }
      out.push(
        '<div class="table-responsive my-3"><table class="table table-bordered table-striped table-sm align-middle mb-0">' +
          '<thead class="table-light"><tr>' +
          headers.map((h) => `<th>${formatInline(h, publishedSlugs)}</th>`).join('') +
          '</tr></thead><tbody>' +
          rows
            .map(
              (r) =>
                '<tr>' +
                r.map((c) => `<td>${formatInline(c, publishedSlugs)}</td>`).join('') +
                '</tr>'
            )
            .join('') +
          '</tbody></table></div>'
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      out.push(
        '<ol class="mb-3">' +
          items.map((it) => `<li class="mb-1">${formatInline(it, publishedSlugs)}</li>`).join('') +
          '</ol>'
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      out.push(
        '<ul class="mb-3">' +
          items.map((it) => `<li class="mb-1">${formatInline(it, publishedSlugs)}</li>`).join('') +
          '</ul>'
      );
      continue;
    }

    // Paragraph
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
    out.push(`<p class="mb-3">${formatInline(paraLines.join(' '), publishedSlugs)}</p>`);
  }

  return out.join('\n');
}

function replacePlaceholders(text, cfg) {
  return text
    .replace(/\{\{PUBLISHER_NAME\}\}/g, cfg.publisherName)
    .replace(/\{\{PUBLISHER_ROLE\}\}/g, cfg.publisherRole)
    .replace(/\{\{AGENT_RERA\}\}/g, cfg.agentRera)
    .replace(/\{\{CONTACT_URL\}\}/g, cfg.contactUrl);
}

export function buildScheduledBlogs() {
  const cfg = JSON.parse(fs.readFileSync(publisherConfigPath, 'utf8'));
  const todayIST = getTodayIST();
  const maxPosts = Number(cfg.maxPosts || 40);
  const minWords = Number(cfg.minIndexableWordCount || 220);

  const files = fs
    .readdirSync(blogsSourceDir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .slice(0, maxPosts);

  const parsedPosts = files.map((file, idx) => {
    const filePath = path.join(blogsSourceDir, file);
    const raw = fs.readFileSync(filePath, 'utf8');
    const lastmod = fs.statSync(filePath).mtime.toISOString().slice(0, 10);
    const replaced = replacePlaceholders(raw, cfg);
    if (/\{\{[^}]+\}\}/.test(replaced)) {
      throw new Error(`Unreplaced placeholder found in ${file}`);
    }
    const { data, body } = parseFrontMatter(replaced);
    return {
      id: idx + 1,
      file,
      title: data.title || file,
      meta_title: data.meta_title || data.title || file,
      meta_description: data.meta_description || '',
      slug: data.slug,
      category: data.category || '',
      tag: data.tag || '',
      read_time: data.read_time || '',
      primary_keyword: data.primary_keyword || data.tag || '',
      secondary_keywords: Array.isArray(data.secondary_keywords) ? data.secondary_keywords : [],
      publish_date: data.publish_date || todayIST,
      lastmod,
      body,
    };
  });

  // Strict IST date gate: never publish future-dated posts unless explicitly forced
  const publishAll = cfg.publishAllImmediately === true;
  const duePosts = publishAll
    ? parsedPosts
    : parsedPosts.filter((p) => p.publish_date && p.publish_date <= todayIST);
  const publishedSlugs = new Set(duePosts.map((p) => p.slug));

  const scheduledOutput = duePosts.map((p) => {
    const wordCount = p.body.split(/\s+/).filter(Boolean).length;
    const readMins = Math.max(1, Math.round(wordCount / 200));
    return {
      id: `sched_${p.id}`,
      slug: p.slug,
      title: p.title,
      meta_title: p.meta_title,
      meta_description: p.meta_description,
      summary: p.meta_description,
      primary_keyword: p.primary_keyword,
      secondary_keywords: p.secondary_keywords,
      category:
        p.category ||
        (p.primary_keyword ? p.primary_keyword.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Buyer Guide'),
      tag: p.tag || undefined,
      publish_date: p.publish_date,
      date: p.publish_date,
      lastmod: p.lastmod,
      wordCount,
      readTime: p.read_time || `${readMins} min read`,
      contentHtml: markdownToHtml(p.body, publishedSlugs),
      isScheduledPost: true,
    };
  });

  // Load legacy existingBlogs.json to either prune thin doorway pages or record 301 redirects
  let existingBlogs = [];
  if (fs.existsSync(existingBlogsPath)) {
    const existingMtime = fs.statSync(existingBlogsPath).mtime.toISOString().slice(0, 10);
    const rawExisting = fs.readFileSync(existingBlogsPath, 'utf8').replace(/^\uFEFF/, '');
    existingBlogs = JSON.parse(rawExisting).map((b) => ({
      ...b,
      lastmod: b.lastmod || existingMtime,
    }));
  }

  const scheduledSlugSet = new Set(scheduledOutput.map((p) => p.slug));
  const includeLegacy = cfg.includeLegacyThinBlogs === true;
  const retiredSlugs = [];
  const mergedExisting = [];

  for (const b of existingBlogs) {
    if (!b.slug || scheduledSlugSet.has(b.slug)) continue;
    const plainText = String(b.contentHtml || '').replace(/<[^>]+>/g, ' ').trim();
    const wc = plainText ? plainText.split(/\s+/).length : 0;
    const isBoilerplate = /Guide\s*#\d+/i.test(b.title || '') || wc < minWords;

    if (includeLegacy && !isBoilerplate) {
      mergedExisting.push({ ...b, wordCount: wc });
    } else {
      retiredSlugs.push(b.slug);
    }
  }

  // Save retired slugs so backend/server.js can 301-redirect them cleanly to /blog
  const retiredPath = path.resolve(__dirname, '../src/data/retiredBlogSlugs.json');
  fs.writeFileSync(retiredPath, JSON.stringify(retiredSlugs, null, 2), 'utf8');

  const rawList = [...scheduledOutput, ...mergedExisting];

  // Ensure every post has a unique, keyword-relevant meta_description
  const descCounts = new Map();
  for (const post of rawList) {
    const key = (post.meta_description || post.summary || '').trim().toLowerCase();
    if (key) descCounts.set(key, (descCounts.get(key) || 0) + 1);
  }
  const seenDescs = new Set();

  let totalContextualLinks = 0;
  const output = rawList.map((post) => {
    const { html, linksAdded } = injectContextualLinks(post.contentHtml || '');
    totalContextualLinks += linksAdded;

    let metaDesc = (post.meta_description || post.summary || '').trim();
    const normDesc = metaDesc.toLowerCase();
    const isDuplicate = !metaDesc || (descCounts.get(normDesc) || 0) > 1 || seenDescs.has(normDesc);
    if (isDuplicate) {
      const cat = post.category || 'Buyer Guide';
      const base = `${post.title} — ${cat} for Godrej Blue, BL Saha Road, New Alipore, Kolkata (WBRERA/P/KOL/2024/002211).`;
      metaDesc = base.length > 155 ? `${base.slice(0, 152).trim()}...` : base;
    }
    seenDescs.add(metaDesc.toLowerCase());

    return {
      ...post,
      meta_description: metaDesc,
      summary: post.summary && !isDuplicate ? post.summary : metaDesc,
      contentHtml: html,
    };
  });

  fs.mkdirSync(path.dirname(outPublishedJson), { recursive: true });
  fs.writeFileSync(outPublishedJson, JSON.stringify(output, null, 2), 'utf8');

  const indexOutput = output.map(({ contentHtml, ...meta }) => meta);
  fs.writeFileSync(outIndexJson, JSON.stringify(indexOutput, null, 2), 'utf8');

  fs.mkdirSync(path.dirname(outPublicJson), { recursive: true });
  fs.writeFileSync(outPublicJson, JSON.stringify(output, null, 2), 'utf8');

  console.log(
    `📅 [Blogs] IST Date: ${todayIST} | Scheduled Due: ${scheduledOutput.length}/${parsedPosts.length} | Pruned Thin Posts (301→/blog): ${retiredSlugs.length} | Live: ${output.length} | Links Added: ${totalContextualLinks}`
  );
  return { todayIST, total: parsedPosts.length, published: output };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildScheduledBlogs();
}
