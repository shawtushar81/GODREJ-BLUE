const LINK_RULES = [
  { href: '/3-bhk', regex: /\b(3\s*BHK)\b/i },
  { href: '/4-bhk', regex: /\b(4\s*BHK)\b/i },
  { href: '/floor-plans', regex: /\b(floor\s+plans?)\b/i },
  { href: '/price-and-payment-plan', regex: /\b(price|pricing|payment\s+plan|cost\s+sheet)\b/i },
  { href: '/rera', regex: /\b(WBRERA|RERA)\b/ },
  { href: '/amenities', regex: /\b(amenities)\b/i },
  { href: '/location', regex: /\b(location)\b/i },
];

const SKIP_OPEN_TAG = /^<(a|h[1-6]|code|pre|script|style|button)\b/i;
const SKIP_CLOSE_TAG = /^<\/(a|h[1-6]|code|pre|script|style|button)\b/i;

/**
 * Injects contextual internal links for the first unlinked mention of each
 * key conversion term in body text (never inside headings, existing links, or tags).
 */
export function injectContextualLinks(html) {
  if (!html || typeof html !== 'string') return { html: html || '', linksAdded: 0 };

  const usedHrefs = new Set();
  for (const rule of LINK_RULES) {
    if (html.includes(`href="${rule.href}"`) || html.includes(`href='${rule.href}'`)) {
      usedHrefs.add(rule.href);
    }
  }

  const tokens = html.split(/(<[^>]+>)/g);
  let skipDepth = 0;
  let linksAdded = 0;

  const out = tokens.map((token) => {
    if (!token) return token;
    if (token.startsWith('<')) {
      if (SKIP_OPEN_TAG.test(token) && !token.endsWith('/>')) {
        skipDepth += 1;
      } else if (SKIP_CLOSE_TAG.test(token) && skipDepth > 0) {
        skipDepth -= 1;
      }
      return token;
    }

    if (skipDepth > 0) return token;

    let text = token;
    for (const rule of LINK_RULES) {
      if (usedHrefs.has(rule.href)) continue;
      // Avoid matching inside already-injected anchor tags in the same text chunk
      const parts = text.split(/(<a\b[^>]*>[\s\S]*?<\/a>)/gi);
      let matched = false;
      for (let i = 0; i < parts.length; i += 1) {
        if (i % 2 === 1) continue; // existing anchor
        if (rule.regex.test(parts[i])) {
          parts[i] = parts[i].replace(
            rule.regex,
            `<a href="${rule.href}">$1</a>`
          );
          matched = true;
          usedHrefs.add(rule.href);
          linksAdded += 1;
          break;
        }
      }
      if (matched) {
        text = parts.join('');
      }
    }
    return text;
  });

  return { html: out.join(''), linksAdded };
}
