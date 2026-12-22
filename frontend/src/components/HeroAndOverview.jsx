import React, { useState } from 'react';

const CONFIG_OPTIONS = {
  '3bhk': {
    label: '3 BHK Residences',
    variants: '3 BHK-R • 3 BHK-L • 3 BHK-XL',
    carpet: '901.27 – 1,193.08 sq.ft',
    sbua: '1,509.81 – 2,088.33 sq.ft',
    note: 'Includes deck & triple-height balcony options (Brochure pp. 29–31)',
  },
  '4bhk': {
    label: '4 BHK Luxury',
    variants: '4 BHK-L • 4 BHK-XL (+ Servant)',
    carpet: '1,526.34 – 1,729.34 sq.ft',
    sbua: '2,514.09 – 2,862.69 sq.ft',
    note: 'Expansive corner layouts with servant room option (Brochure pp. 32–33)',
  },
};

export default function HeroAndOverview({ onOpenModal }) {
  const [selectedConfig, setSelectedConfig] = useState('3bhk');
  const activeCfg = CONFIG_OPTIONS[selectedConfig];

  return (
    <>
      {/* Hero Stage + Interactive Funnel Card */}
      <section className="position-relative overflow-hidden" style={{ backgroundColor: '#061838' }}>
        <div
          className="py-4 py-lg-5 text-white position-relative"
          style={{
            background: 'radial-gradient(circle at 80% 20%, rgba(14, 116, 144, 0.28) 0%, transparent 50%), linear-gradient(135deg, #061838 0%, #0a2558 100%)',
          }}
        >
          <div className="container">
            <div className="row align-items-center g-4 g-lg-5">
              {/* Left: Story Hook & Trust */}
              <div className="col-lg-7">
                <div className="d-inline-flex align-items-center flex-wrap gap-2 mb-3">
                  <span
                    className="badge rounded-pill px-3 py-2 fw-semibold"
                    style={{
                      backgroundColor: 'rgba(201, 162, 77, 0.16)',
                      color: '#fde68a',
                      border: '1px solid rgba(201, 162, 77, 0.45)',
                    }}
                  >
                    WBRERA/P/KOL/2024/002211
                  </span>
                  <span className="small" style={{ color: '#cbd5e1' }}>
                    82/1 B.L. Saha Road, New Alipore, Kolkata
                  </span>
                </div>

                <h1 className="font-editorial display-5 fw-bold mb-3 text-white">
                  Godrej Blue — The House of Calm Waters
                </h1>

                <p className="mb-4 prose-limit" style={{ color: '#dbeafe', fontSize: '1.08rem' }}>
                  Imagine returning from South Kolkata&apos;s bustle to a <strong className="text-white">0.8-acre natural central pond</strong>,
                  surrounded by <strong className="text-white">7 high-rise towers</strong> and <strong className="text-white">~2 acres of vehicle-free podium greens</strong>.
                  Expansive 3 &amp; 4 BHK residences crafted for generational living.
                </p>

                <div className="row g-2 g-md-3">
                  {[
                    { k: '7 Towers', v: 'Low-Density Master Plan' },
                    { k: '0.8 Acres', v: 'Natural Central Pond' },
                    { k: '18,000 Sq.Ft.', v: 'Club by the Calm Waters' },
                    { k: 'Price', v: 'To be confirmed by GPL' },
                  ].map((item) => (
                    <div className="col-6 col-sm-3" key={item.k}>
                      <div className="stat-pill h-100">
                        <div className="fw-bold text-white small">{item.k}</div>
                        <div style={{ color: '#bfdbfe', fontSize: '0.75rem' }}>{item.v}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Quick-Select Funnel Card */}
              <div className="col-lg-5">
                <div className="funnel-glass rounded-4 p-4 text-dark">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="text-uppercase fw-bold small" style={{ color: '#7a1c38', letterSpacing: '1px' }}>
                      Step 1: Select Home Size
                    </span>
                    <span className="badge bg-success-subtle text-success">RERA Verified</span>
                  </div>

                  <div className="btn-group w-100 mb-3" role="group" aria-label="Select residence size">
                    <button
                      type="button"
                      className={`btn fw-semibold ${selectedConfig === '3bhk' ? 'text-white' : 'btn-outline-secondary'}`}
                      style={selectedConfig === '3bhk' ? { backgroundColor: '#061838', borderColor: '#061838' } : {}}
                      onClick={() => setSelectedConfig('3bhk')}
                    >
                      3 BHK Homes
                    </button>
                    <button
                      type="button"
                      className={`btn fw-semibold ${selectedConfig === '4bhk' ? 'text-white' : 'btn-outline-secondary'}`}
                      style={selectedConfig === '4bhk' ? { backgroundColor: '#061838', borderColor: '#061838' } : {}}
                      onClick={() => setSelectedConfig('4bhk')}
                    >
                      4 BHK Luxury
                    </button>
                  </div>

                  <div className="p-3 rounded-3 mb-3" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <div className="fw-bold" style={{ color: '#061838' }}>{activeCfg.variants}</div>
                    <div className="d-flex justify-content-between small mt-2">
                      <span className="text-muted">RERA Net Carpet:</span>
                      <strong className="text-dark">{activeCfg.carpet}</strong>
                    </div>
                    <div className="d-flex justify-content-between small mt-1">
                      <span className="text-muted">Super Built-Up:</span>
                      <strong className="text-dark">{activeCfg.sbua}</strong>
                    </div>
                    <div className="small text-secondary mt-2 pt-2 border-top">{activeCfg.note}</div>
                  </div>

                  <div className="d-grid gap-2">
                    <button
                      type="button"
                      className="btn btn-lg text-white fw-semibold"
                      style={{ backgroundColor: '#7a1c38' }}
                      onClick={() => onOpenModal('enquiry')}
                    >
                      Get {selectedConfig === '3bhk' ? '3 BHK' : '4 BHK'} Cost Sheet &amp; Visit →
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-primary fw-semibold"
                      onClick={() => onOpenModal('brochure')}
                    >
                      Download Official Brochure PDF
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 01 — The Story */}
      <section id="overview" className="py-5" style={{ backgroundColor: 'var(--gb-surface-ivory)' }}>
        <div className="container py-lg-4">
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
                  style={{ objectFit: 'cover', maxHeight: '480px' }}
                />
                <div
                  className="position-absolute bottom-0 start-0 m-3 px-3 py-2 rounded-3 text-white shadow"
                  style={{ backgroundColor: 'rgba(6, 24, 56, 0.92)', borderLeft: '3px solid #c9a24d' }}
                >
                  <div className="small fw-semibold">82/1 B.L. Saha Road, Ward 116 • New Alipore</div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <span className="chapter-eyebrow">Chapter 01 • The Story</span>
              <h2 className="font-editorial display-6 fw-bold mt-2 mb-3" style={{ color: '#061838' }}>
                A Quiet Water-Facing Sanctuary Inside South Kolkata
              </h2>
              <p className="text-secondary lh-lg mb-3">
                For decades, South Kolkata families had to choose between cramped standalone buildings in New Alipore
                or relocating far from established schools, Tollygunge Club, and Metro connectivity.
              </p>
              <p className="text-secondary lh-lg mb-4">
                <strong>Godrej Blue</strong> solves that trade-off. Built around a preserved <strong>0.8-acre natural pond</strong>,
                the master plan elevates vehicular traffic away from the <strong>~2-acre landscaped podium</strong>—creating
                a calm, cross-ventilated community where grandparents walk safely at dawn and children grow up outdoors.
              </p>

              <div className="d-flex flex-wrap gap-2">
                <a href="#amenities" className="btn text-white fw-semibold px-4" style={{ backgroundColor: '#061838' }}>
                  Explore Lifestyle Worlds ↓
                </a>
                <a href="#floor-plans" className="btn btn-outline-dark fw-semibold px-4">
                  Compare 3 &amp; 4 BHK Plans
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
