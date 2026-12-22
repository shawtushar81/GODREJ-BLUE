import { useEffect } from 'react';
import { DEFAULT_OG_IMAGE, SEO_ROUTES, SITE_BASE_URL, truncateSeo } from '../data/seoRoutes';
import { buildRouteJsonLd } from '../data/structuredData';

function setMetaTag(attrName, attrVal, content) {
  let el = document.querySelector(`meta[${attrName}="${attrVal}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export default function SeoHead({
  routeKey,
  customTitle,
  customDescription,
  customCanonical,
  customOgType = 'website',
  customOgImage,
  customJsonLd = null,
  skipTruncate = false,
  noIndex = false,
}) {
  const base = SEO_ROUTES[routeKey] || SEO_ROUTES['/'];
  const rawTitle = customTitle || base.title;
  const rawDesc = customDescription || base.description;
  const title = skipTruncate ? rawTitle : truncateSeo(rawTitle, 59);
  const description = skipTruncate ? rawDesc : truncateSeo(rawDesc, 154);
  const canonical = customCanonical || base.canonical || `${SITE_BASE_URL}${routeKey}`;
  const ogImage = customOgImage || base.ogImage || DEFAULT_OG_IMAGE;

  useEffect(() => {
    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:type', customOgType);
    setMetaTag('property', 'og:url', canonical);
    setMetaTag('property', 'og:site_name', 'Godrej Blue New Alipore');
    setMetaTag('property', 'og:image', ogImage);
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', ogImage);

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonical);

    let jsonLdScript = document.getElementById('route-jsonld');
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.id = 'route-jsonld';
      jsonLdScript.type = 'application/ld+json';
      document.head.appendChild(jsonLdScript);
    }
    const payload =
      customJsonLd || buildRouteJsonLd(routeKey, title, description, canonical);
    jsonLdScript.textContent = JSON.stringify(payload);
  }, [routeKey, title, description, canonical, customOgType, ogImage, customJsonLd, noIndex]);

  return null;
}
