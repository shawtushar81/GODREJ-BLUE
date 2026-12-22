import React, { useState } from 'react';

const AMENITY_PILLARS = [
  {
    title: '5+ Pondside Amenities',
    image: '/landing_page/assets/images/amenities_icon_5_pondside.png',
    items: ['Viewing Deck over Natural Pond', 'Pondside Promenade', 'Serene Sit-outs', 'Reflexology Path', 'Yoga Lawn'],
  },
  {
    title: '15+ Clubhouse Amenities',
    image: '/landing_page/assets/images/amenities_icon_15_clubhouse.png',
    items: ['Infinity Edge Swimming Pool', 'State-of-the-Art Gymnasium', 'Indoor Games & Squash', 'Banquet & Lounge', 'Mini Theatre & Library'],
  },
  {
    title: '20+ Podium Amenities',
    image: '/landing_page/assets/images/amenities_icon_20_podium.png',
    items: ['Vehicle-Free Landscaped Podium', 'Kids Play Zone', 'Senior Citizen Corner', 'Jogging & Cycling Track', 'Multi-purpose Court'],
  },
];

const FLOOR_PLANS = [
  {
    key: '3bhk',
    label: '3 BHK',
    area: '1509.81 – 2088.33 sq.ft (SBUA)',
    price: 'To be confirmed by Godrej Properties',
    image: '/landing_page/assets/img/plans/pdf_plan_p29_Im0.png',
    highlights: [
      '3 BHK-R: 901.27 sq.ft RERA Net Carpet | 1509.81 sq.ft SBUA',
      '3 BHK-L: 1080.17 sq.ft RERA Net Carpet | 1870.19–1878.75 sq.ft SBUA',
      '3 BHK-XL: 1193.08 sq.ft RERA Net Carpet | 2082.70–2088.33 sq.ft SBUA',
    ],
  },
  {
    key: '4bhk',
    label: '4 BHK - L',
    area: '2514.09 – 2522.82 sq.ft (SBUA)',
    price: 'To be confirmed by Godrej Properties',
    image: '/landing_page/assets/img/plans/pdf_plan_p32_Im0.png',
    highlights: [
      'RERA Net Carpet Area: 1526.34 sq.ft',
      'Total RERA Area: 1704.16 – 1711.48 sq.ft',
      'Triple height balcony variants A, B & C (Brochure p. 32)',
    ],
  },
  {
    key: '4bhk_servant',
    label: '4 BHK - XL (Servant)',
    area: '2859.62 – 2862.69 sq.ft (SBUA)',
    price: 'To be confirmed by Godrej Properties',
    image: '/landing_page/assets/img/plans/pdf_plan_p33_Im0.png',
    highlights: [
      'RERA Net Carpet Area: 1729.34 sq.ft',
      'Total RERA Area: 1918.25 – 1929.99 sq.ft',
      'Includes servant room & W.C. (Brochure p. 33)',
    ],
  },
];

export default function AmenitiesAndFloorPlans({ onOpenModal }) {
  const [activePlanKey, setActivePlanKey] = useState('3bhk');
  const activePlan = FLOOR_PLANS.find((p) => p.key === activePlanKey) || FLOOR_PLANS[0];

  return (
    <>
      {/* Chapter 02 — Three Worlds of Living */}
      <section id="amenities" className="py-5 bg-white">
        <div className="container py-lg-4">
          <div className="text-center mb-5">
            <span className="chapter-eyebrow">Chapter 02 • Lifestyle Sanctuary</span>
            <h2 className="font-editorial display-6 fw-bold mt-2" style={{ color: '#061838' }}>
              Three Worlds: Pondside, Clubhouse &amp; Podium
            </h2>
            <p className="text-secondary small mx-auto mb-0" style={{ maxWidth: '620px' }}>
              Over 40 curated experiences thoughtfully separated across water-facing decks, an 18,000 sq.ft. social club, and a vehicle-free landscaped podium.
            </p>
          </div>

          <div className="row g-4">
            {AMENITY_PILLARS.map((pillar, idx) => {
              const variantClass = idx === 0 ? 'is-pond' : idx === 1 ? 'is-club' : 'is-podium';
              return (
              <div className="col-md-4" key={pillar.title}>
                <div className={`card card-interactive amenity-pillar-card ${variantClass} h-100 border-0 shadow-sm rounded-4 p-4 text-center`}>
                  <img
                    src={pillar.image}
                    alt={`${pillar.title} icon at Godrej Blue New Alipore`}
                    className="mx-auto mb-3"
                    width="180"
                    height="72"
                    loading="lazy"
                    decoding="async"
                    style={{ height: '72px', width: 'auto', objectFit: 'contain' }}
                  />
                  <h3 className="h4 fw-bold mb-3" style={{ color: '#002e6e' }}>
                    {pillar.title}
                  </h3>
                  <ul className="list-unstyled text-secondary small mb-0 d-flex flex-column gap-2">
                    {pillar.items.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Chapter 03 — Choose Your Residence */}
      <section id="floor-plans" className="py-5" style={{ backgroundColor: 'var(--gb-surface-ivory)' }}>
        <div className="container py-lg-4">
          <div className="text-center mb-4">
            <span className="chapter-eyebrow">Chapter 03 • Residences &amp; Floor Plans</span>
            <h2 className="font-editorial display-6 fw-bold mt-2" style={{ color: '#061838' }}>
              Compare 3 BHK &amp; 4 BHK Brochure Layouts
            </h2>
            <p className="text-secondary small mx-auto mb-0" style={{ maxWidth: '600px' }}>
              Select a configuration below to inspect verified RERA Net Carpet Area, Super Built-Up Area, and request the tower-wise cost sheet.
            </p>
          </div>

          <div className="d-flex justify-content-center flex-wrap gap-2 mb-4">
            {FLOOR_PLANS.map((plan) => {
              const isActive = plan.key === activePlanKey;
              return (
                <button
                  key={plan.key}
                  type="button"
                  onClick={() => setActivePlanKey(plan.key)}
                  className={`btn px-4 py-2 fw-semibold rounded-pill ${
                    isActive ? 'text-white shadow-sm' : 'btn-outline-secondary'
                  }`}
                  style={isActive ? { backgroundColor: '#002e6e', borderColor: '#002e6e' } : {}}
                >
                  {plan.label}
                </button>
              );
            })}
          </div>

          <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
            <div className="row g-0 align-items-center">
              <div className="col-lg-6 bg-light p-4 text-center">
                <img
                  src={activePlan.image}
                  alt={`${activePlan.label} unit floor plan layout at Godrej Blue New Alipore`}
                  className="img-fluid rounded-3"
                  width="640"
                  height="360"
                  loading="lazy"
                  decoding="async"
                  style={{ maxHeight: '380px', objectFit: 'contain' }}
                />
              </div>
              <div className="col-lg-6 p-4 p-lg-5">
                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                  <span className="badge bg-primary-subtle text-primary px-3 py-2">
                    {activePlan.label}
                  </span>
                  <span className="badge bg-success-subtle text-success px-2 py-2">
                    ~67.5% Total RERA Efficiency
                  </span>
                </div>
                <h3 className="fw-bold mb-1" style={{ color: '#001f4d' }}>
                  {activePlan.area}
                </h3>
                <div className="fs-4 fw-bold mb-3" style={{ color: '#7a1c38' }}>
                  {activePlan.price}
                </div>
                <ul className="list-unstyled text-secondary mb-4 d-flex flex-column gap-2">
                  {activePlan.highlights.map((hl) => (
                    <li key={hl}>✓ {hl}</li>
                  ))}
                </ul>
                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn text-white fw-semibold px-4"
                    style={{ backgroundColor: '#002e6e' }}
                    onClick={() => onOpenModal('brochure')}
                  >
                    Download Floor Plan PDF
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-dark fw-semibold px-4"
                    onClick={() => onOpenModal('enquiry')}
                  >
                    Request Cost Sheet
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
