import projectData from './project.json';
import publisherConfig from './publisherConfig.json';
import { SEO_ROUTES, SITE_BASE_URL } from './seoRoutes';

const RERA_ID = projectData.project.rera.registration_number;

const BREADCRUMB_LABELS = {
  '/': 'Home',
  '/3-bhk': '3 BHK',
  '/4-bhk': '4 BHK',
  '/floor-plans': 'Floor Plans',
  '/price-and-payment-plan': 'Price & Payment Plan',
  '/amenities': 'Amenities',
  '/location': 'Location',
  '/rera': 'RERA',
  '/faq': 'FAQ',
  '/blog': 'Blog',
  '/godrej-blue': 'Godrej Blue Guides',
  '/contact': 'Contact',
  '/thank-you': 'Thank You',
  '/admin': 'Admin',
};

export function buildClusterArticleJsonLd(article, canonicalUrl) {
  const url = canonicalUrl || article.canonical || `${SITE_BASE_URL}/godrej-blue/${article.slug}/`;
  const reraId = article.rera_id || RERA_ID;
  const graph = [
    {
      '@type': 'RealEstateListing',
      '@id': `${url}#listing`,
      name: article.title,
      url,
      description: article.meta_description || '',
      datePosted: article.date || '2026-12-07',
      priceRange: '₹2.40 Cr - ₹4.65 Cr',
      identifier: {
        '@type': 'PropertyValue',
        propertyID: 'WBRERA',
        value: reraId,
      },
    },
    {
      '@type': 'SingleFamilyResidence',
      '@id': `${url}#residence`,
      name: 'Godrej Blue — 3 & 4 BHK Residences',
      numberOfRooms: '3, 4',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '82/1 BL Saha Road, New Alipore',
        addressLocality: 'Kolkata',
        addressRegion: 'West Bengal',
        postalCode: '700053',
        addressCountry: 'IN',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 22.5015,
        longitude: 88.3340,
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_BASE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Godrej Blue', item: `${SITE_BASE_URL}/godrej-blue/` },
        { '@type': 'ListItem', position: 3, name: article.title, item: url },
      ],
    },
  ];

  if (Array.isArray(article.faqs) && article.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: article.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildBlogPostJsonLd(post, canonicalUrl) {
  const url = canonicalUrl || `${SITE_BASE_URL}/blog/${post.slug}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: post.meta_title || post.title,
        description: post.meta_description || post.summary || '',
        inLanguage: 'en-IN',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_BASE_URL}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        headline: post.title,
        description: post.meta_description || post.summary || '',
        datePublished: post.publish_date || post.date,
        dateModified: post.publish_date || post.date,
        mainEntityOfPage: { '@type': 'WebPage', '@id': `${url}#webpage` },
        keywords: [post.primary_keyword, ...(post.secondary_keywords || [])].filter(Boolean).join(', '),
        author: {
          '@type': 'Organization',
          name: publisherConfig.publisherName,
        },
        publisher: {
          '@type': 'Organization',
          name: publisherConfig.publisherName,
        },
      },
    ],
  };
}

const PROJECT_ROUTES = new Set([
  '/',
  '/3-bhk',
  '/4-bhk',
  '/floor-plans',
  '/price-and-payment-plan',
  '/amenities',
  '/location',
  '/rera',
]);

function getUnitSizesForRoute(routeKey) {
  let units = projectData.units;
  if (routeKey === '/3-bhk') units = units.filter((u) => u.category === '3 BHK');
  if (routeKey === '/4-bhk') units = units.filter((u) => u.category === '4 BHK');

  return units.map((u) => {
    const sbua = u.super_built_up_area_sqft;
    const minVal = typeof sbua === 'object' ? sbua.min : sbua;
    const maxVal = typeof sbua === 'object' ? sbua.max : sbua;
    return {
      '@type': 'QuantitativeValue',
      name: `${u.typology} Super Built-Up Area (RERA Net Carpet: ${u.rera_net_carpet_area_sqft} sq ft)`,
      minValue: minVal,
      maxValue: maxVal,
      unitCode: 'FTK',
      unitText: 'sq ft',
    };
  });
}

function buildFaqEntity() {
  const unitSummary = projectData.units
    .map((u) => {
      const sbua = u.super_built_up_area_sqft;
      const sbuaStr = typeof sbua === 'object' ? `${sbua.min}–${sbua.max}` : `${sbua}`;
      return `${u.typology} (RERA Net Carpet: ${u.rera_net_carpet_area_sqft} sq ft, SBUA: ${sbuaStr} sq ft)`;
    })
    .join('; ');

  return {
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Where is ${projectData.project.name} located?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${projectData.project.name} is located at ${projectData.project.location}.`,
        },
      },
      {
        '@type': 'Question',
        name: 'What is the WBRERA registration number?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${RERA_ID}, verifiable on ${projectData.project.rera.portal_url}.`,
        },
      },
      {
        '@type': 'Question',
        name: 'What apartment configurations are available in the brochure?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: unitSummary,
        },
      },
      {
        '@type': 'Question',
        name: 'What is the pricing and possession date?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Pricing and possession date are to be confirmed by Godrej Properties.',
        },
      },
      {
        '@type': 'Question',
        name: 'How many milestones are in the brochure payment plan?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: `The brochure outlines ${projectData.payment_plan.milestones.length} construction-linked milestones totalling ${projectData.payment_plan.total_percent}%.`,
        },
      },
    ],
  };
}

export function buildRouteJsonLd(routeKey, customTitle, customDescription, customCanonical) {
  const seo = SEO_ROUTES[routeKey] || SEO_ROUTES['/'];
  const url = customCanonical || seo.canonical || `${SITE_BASE_URL}${routeKey}`;
  const title = customTitle || seo.title;
  const description = customDescription || seo.description;

  const breadcrumbItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${SITE_BASE_URL}/`,
    },
  ];
  if (routeKey !== '/') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: BREADCRUMB_LABELS[routeKey] || title,
      item: url,
    });
  }

  const graph = [
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: title,
      description,
      inLanguage: 'en-IN',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: breadcrumbItems,
    },
  ];

  if (PROJECT_ROUTES.has(routeKey)) {
    graph.push({
      '@type': 'RealEstateListing',
      '@id': `${url}#listing`,
      name: projectData.project.name,
      url,
      description,
      identifier: {
        '@type': 'PropertyValue',
        propertyID: 'WBRERA',
        value: RERA_ID,
      },
      about: {
        '@type': 'Residence',
        name: `${projectData.project.name} — ${projectData.project.location}`,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'BL Saha Road, New Alipore',
          addressLocality: 'Kolkata',
          addressRegion: 'West Bengal',
          addressCountry: 'IN',
        },
        floorSize: getUnitSizesForRoute(routeKey),
      },
    });
  }

  if (routeKey === '/' || routeKey === '/faq') {
    graph.push(buildFaqEntity());
  }

  // Organization schema is emitted ONLY when Stage 0 confirms written authorization details
  const auth = projectData.meta?.stage_0_authorization;
  if (auth && auth.status === 'confirmed' && auth.authorization_reference) {
    graph.push({
      '@type': 'Organization',
      name: projectData.project.developer,
      url: projectData.project.official_developer_website,
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
