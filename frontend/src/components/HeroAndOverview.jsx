import React from 'react';

export default function HeroAndOverview({ onOpenModal }) {
  return (
    <>
      {/* Hero Section */}
      <section className="position-relative overflow-hidden" style={{ backgroundColor: '#001538' }}>
        <picture>
          <source media="(max-width: 767px)" srcSet="/landing_page/assets/images/blue_mob_30.webp" />
          <img
            src="/landing_page/assets/images/blue_desk_30.webp"
            alt="Godrej Blue residential project on BL Saha Road, New Alipore, Kolkata"
            className="hero-picture-img"
            width="1600"
            height="800"
            fetchPriority="high"
            decoding="async"
          />
        </picture>

        <div
          className="container py-4 py-lg-5 text-white"
          style={{
            background: 'linear-gradient(180deg, rgba(0,21,56,0.94) 0%, rgba(0,38,94,0.98) 100%)',
          }}
        >
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <span
                className="badge rounded-pill mb-2 px-3 py-2"
                style={{ backgroundColor: 'rgba(212, 175, 55, 0.2)', color: '#facc15', border: '1px solid rgba(250, 204, 21, 0.4)' }}
              >
                WBRERA/P/KOL/2024/002211 • BL Saha Road, New Alipore
              </span>
              <h1 className="display-6 fw-bold mb-2 text-white">
                GODREJ BLUE — The Essence of Expansive Living
              </h1>
              <p className="mb-3 prose-limit" style={{ color: '#dbeafe', fontSize: '1.05rem' }}>
                3 &amp; 4 BHK Residences across 7 Towers with a 0.8-acre natural pond and ~2 acres of podium amenities.
                Pricing: <strong className="text-white">To be confirmed by Godrej Properties</strong>.
              </p>
              <div className="row g-2 small" style={{ color: '#e2e8f0' }}>
                <div className="col-6 col-md-3"><strong>Location:</strong> BL Saha Rd, New Alipore</div>
                <div className="col-6 col-md-3"><strong>Homes:</strong> 3 &amp; 4 BHK</div>
                <div className="col-6 col-md-3"><strong>RERA:</strong> WBRERA/P/KOL/2024/002211</div>
                <div className="col-6 col-md-3"><strong>Possession:</strong> To be confirmed</div>
              </div>
            </div>
            <div className="col-lg-4 d-flex flex-wrap gap-2 justify-content-lg-end">
              <button
                type="button"
                className="btn btn-lg text-white fw-semibold px-4"
                style={{ backgroundColor: '#7a1c38' }}
                onClick={() => onOpenModal('enquiry')}
              >
                Book Site Visit / Enquire
              </button>
              <button
                type="button"
                className="btn btn-lg btn-outline-light fw-semibold px-4"
                onClick={() => onOpenModal('brochure')}
              >
                Download Brochure
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Overview Section */}
      <section id="overview" className="py-5 bg-white">
        <div className="container py-lg-3">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="position-relative rounded-4 overflow-hidden shadow-lg">
                <img
                  src="/landing_page/assets/img/overview-image-2.jpg"
                  alt="Godrej Blue landscaped podium and pondside living overview in New Alipore"
                  className="img-fluid w-100"
                  width="470"
                  height="476"
                  loading="lazy"
                  decoding="async"
                  style={{ objectFit: 'cover', maxHeight: '460px' }}
                />
                <div
                  className="position-absolute bottom-0 start-0 m-3 px-3 py-2 rounded-3 text-white"
                  style={{ backgroundColor: 'rgba(0, 31, 77, 0.9)' }}
                >
                  <div className="small fw-semibold">7 Towers • 0.8-Acre Pond</div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <span className="text-uppercase fw-bold small" style={{ color: '#7a1c38', letterSpacing: '1.5px' }}>
                Project Overview
              </span>
              <h2 className="fw-bold mt-2 mb-3" style={{ color: '#001f4d' }}>
                A Landmark Address in New Alipore, South Kolkata
              </h2>
              <p className="text-secondary lh-lg mb-4">
                Set along B.L. Saha Road in the coveted New Alipore neighbourhood, Godrej Blue blends timeless
                architecture with tranquil water-facing living. Designed around a signature central pond and expansive
                vehicle-free podium greens, every home offers abundant natural light, cross-ventilation, and curated
                resort-style privileges.
              </p>

              <div className="row g-3 mb-4">
                {[
                  { label: 'Towers', value: '7 Towers' },
                  { label: 'Central Pond', value: '0.8 Acres' },
                  { label: 'Podium Amenities', value: 'About 2 Acres' },
                  { label: 'Clubhouse', value: '18,000 Sq.Ft.' },
                ].map((stat) => (
                  <div className="col-6" key={stat.label}>
                    <div className="p-3 rounded-3 border bg-light h-100">
                      <div className="small text-muted">{stat.label}</div>
                      <div className="fw-bold fs-5" style={{ color: '#002e6e' }}>
                        {stat.value}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="d-flex flex-wrap gap-3">
                <button
                  type="button"
                  className="btn text-white fw-semibold px-4 py-2"
                  style={{ backgroundColor: '#002e6e' }}
                  onClick={() => onOpenModal('brochure')}
                >
                  Request E-Brochure &amp; Price Sheet
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
