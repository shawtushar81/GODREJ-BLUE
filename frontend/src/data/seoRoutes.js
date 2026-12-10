import projectData from './project.json';

export const SITE_BASE_URL =
  projectData.meta?.stage_0_authorization?.permitted_domain
    ? `https://${projectData.meta.stage_0_authorization.permitted_domain}`
    : 'https://godrejblue.co';

export const DEFAULT_OG_IMAGE = `${SITE_BASE_URL}/assets/blue_image/godrej-blue-banner02.webp`;

export const SEO_ROUTES = {
  '/': {
    title: 'Godrej Blue, BL Saha Road, New Alipore | Kolkata',
    description:
      'Godrej Blue on BL Saha Road, New Alipore, Kolkata. 7 towers, 0.8-acre pond, 3 & 4 BHK homes. WBRERA/P/KOL/2024/002211.',
    canonical: `${SITE_BASE_URL}/`,
  },
  '/3-bhk': {
    title: 'Godrej Blue 3 BHK Floor Plans & Carpet Area | Kolkata',
    description:
      '3 BHK-R, 3 BHK-L, and 3 BHK-XL homes at Godrej Blue, New Alipore. RERA net carpet area 901.27 to 1193.08 sq ft.',
    canonical: `${SITE_BASE_URL}/3-bhk`,
  },
  '/4-bhk': {
    title: 'Godrej Blue 4 BHK Floor Plans & Carpet Area | Kolkata',
    description:
      '4 BHK-L and 4 BHK-XL residences at Godrej Blue, BL Saha Road, Kolkata. RERA net carpet area 1526.34 to 1729.34 sq ft.',
    canonical: `${SITE_BASE_URL}/4-bhk`,
  },
  '/floor-plans': {
    title: 'Floor Plans & Unit Sizes | Godrej Blue New Alipore',
    description:
      'Compare 3 BHK-R, 3 BHK-L, 3 BHK-XL, 4 BHK-L, and 4 BHK-XL unit plans, RERA carpet area, and super built-up area.',
    canonical: `${SITE_BASE_URL}/floor-plans`,
  },
  '/price-and-payment-plan': {
    title: 'Price & 16-Milestone Payment Plan | Godrej Blue',
    description:
      'View the 16-milestone construction-linked payment plan totalling 100% from the Godrej Blue brochure. Prices to be confirmed.',
    canonical: `${SITE_BASE_URL}/price-and-payment-plan`,
  },
  '/amenities': {
    title: 'Clubhouse, Pond & Podium Amenities | Godrej Blue',
    description:
      'Explore The Club by the Calm Waters (18,000 sq ft), 0.8-acre pondside decks, infinity pool, and ~2 acres of podium amenities.',
    canonical: `${SITE_BASE_URL}/amenities`,
  },
  '/location': {
    title: 'Location & Distances | Godrej Blue BL Saha Road',
    description:
      'Distances from Godrej Blue, BL Saha Road, New Alipore to Tollygunge Club, metro stations, hospitals, schools, and malls.',
    canonical: `${SITE_BASE_URL}/location`,
  },
  '/rera': {
    title: 'WBRERA Registration Details | Godrej Blue Kolkata',
    description:
      'Godrej Blue WBRERA Registration No. WBRERA/P/KOL/2024/002211 at rera.wb.gov.in, plus unit specifications from brochure.',
    canonical: `${SITE_BASE_URL}/rera`,
  },
  '/faq': {
    title: 'Frequently Asked Questions | Godrej Blue New Alipore',
    description:
      'Answers on Godrej Blue location, WBRERA registration, 3 & 4 BHK unit sizes, amenities, and 16-step payment schedule.',
    canonical: `${SITE_BASE_URL}/faq`,
  },
  '/blog': {
    title: 'Godrej Blue Blog & Buyer Guides | New Alipore',
    description:
      'Guides and articles on Godrej Blue, BL Saha Road, New Alipore, covering unit layouts, location, and WBRERA details.',
    canonical: `${SITE_BASE_URL}/blog`,
  },
  '/contact': {
    title: 'Contact Sales Team | Godrej Blue New Alipore',
    description:
      'Contact the Godrej Properties sales team for Godrej Blue, BL Saha Road, New Alipore enquiries and site visits.',
    canonical: `${SITE_BASE_URL}/contact`,
  },
  '/godrej-blue': {
    title: 'Godrej Blue Guides & Knowledge Clusters | Kolkata',
    description:
      'Explore 50 in-depth guides on Godrej Blue, BL Saha Road, New Alipore: floor plans, pricing, RERA, connectivity, and NRI buying.',
    canonical: `${SITE_BASE_URL}/godrej-blue/`,
  },
  '/thank-you': {
    title: 'Enquiry Received | Godrej Blue New Alipore',
    description:
      'Thank you for contacting Godrej Blue, BL Saha Road, New Alipore. Reference details and brochure download access.',
    canonical: `${SITE_BASE_URL}/thank-you`,
  },
  '/admin': {
    title: 'Admin CRM | Godrej Blue',
    description: 'Administrator lead management portal for Godrej Blue.',
    canonical: `${SITE_BASE_URL}/admin`,
  },
};

export function truncateSeo(text, maxLen) {
  if (!text) return '';
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1).trim()}…`;
}
