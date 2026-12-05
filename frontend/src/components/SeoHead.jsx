import { useEffect } from 'react';
import { SEO_ROUTES, SITE_BASE_URL, truncateSeo } from '../data/seoRoutes';

export default function SeoHead({ routeKey, customTitle, customDescription, customCanonical }) {
  const base = SEO_ROUTES[routeKey] || SEO_ROUTES['/'];
  const title = truncateSeo(customTitle || base.title, 59);
  const description = truncateSeo(customDescription || base.description, 154);
  const canonical = customCanonical || base.canonical || `${SITE_BASE_URL}${routeKey}`;

  useEffect(() => {
    document.title = title;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonical);
  }, [title, description, canonical]);

  return null;
}
