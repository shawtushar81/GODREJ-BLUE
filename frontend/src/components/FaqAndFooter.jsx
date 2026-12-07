import React, { useState } from 'react';

const FAQS = [
  {
    q: 'Where is Godrej Blue located?',
    a: 'Godrej Blue is located on B.L. Saha Road, New Alipore, South Kolkata (PIN 700053), with quick access to Rabindra Sarobar Metro, Tollygunge Club, and South City Mall.',
  },
  {
    q: 'What is the WBRERA registration number of Godrej Blue?',
    a: 'The official WBRERA registration number is WBRERA/P/KOL/2024/002211, verifiable on rera.wb.gov.in.',
  },
  {
    q: 'What apartment configurations are available?',
    a: 'Godrej Blue offers 3 BHK-R (1509.81 sq.ft SBUA), 3 BHK-L (1870.19–1878.75 sq.ft SBUA), 3 BHK-XL (2082.70–2088.33 sq.ft SBUA), 4 BHK-L (2514.09–2522.82 sq.ft SBUA), and 4 BHK-XL (2859.62–2862.69 sq.ft SBUA).',
  },
  {
    q: 'What is the starting price of residences at Godrej Blue?',
    a: 'Pricing is to be confirmed by Godrej Properties.',
  },
  {
    q: 'What are the key project dimensions?',
    a: 'Godrej Blue features 7 towers, a 0.8-acre natural pond, about 2 acres of podium amenities, and an 18,000 sq.ft. clubhouse (The Club by the Calm Waters).',
  },
  {
    q: 'What are the key amenities at Godrej Blue?',
    a: 'Amenities include The Club by the Calm Waters (18,000 sq.ft.), infinity-edge swimming pool, pondside decks and boardwalk, and podium sports and leisure zones.',
  },
  {
    q: 'What is the expected possession timeline?',
    a: 'Possession date is to be confirmed by Godrej Properties.',
  },
  {
    q: 'Which metro stations are closest to the project?',
    a: 'Rabindra Sarobar Metro and Tollygunge Metro stations are approximately 1.3 km away (as per Google Maps, brochure page 11).',
  },
  {
    q: 'How can I enquire or request a site visit?',
    a: 'Click "Enquire Now" anywhere on this page and submit your contact details to connect with the sales team.',
  },
];

export default function FaqAndFooter({ onOpenModal, onNavigate }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <>
      {/* About Godrej Properties */}
      <section id="about-gpl" className="py-5 bg-white">
        <div className="container py-lg-3">
          <div className="row align-items-center g-4">
            <div className="col-lg-3 text-center">
              <img
                src="/assets/img/godrej_properties_logo.svg"
                alt="Godrej Properties Limited developer logo"
                loading="lazy"
                decoding="async"
                style={{ maxWidth: '200px', width: '100%' }}
              />
            </div>
            <div className="col-lg-9">
              <span className="text-uppercase fw-bold small" style={{ color: '#7a1c38', letterSpacing: '1.5px' }}>
                Legacy of Trust Since 1897
              </span>
              <h2 className="fw-bold mt-2 mb-3" style={{ color: '#001f4d' }}>
                About Godrej Properties
              </h2>
              <p className="text-secondary lh-lg mb-0">
                Godrej Properties brings the Godrej Group philosophy of innovation, sustainability, and excellence to the
                real estate industry. Each Godrej Properties development combines a 125+ year legacy of excellence and
                trust with a commitment to cutting-edge design and technology across India&apos;s premier cities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-5" style={{ backgroundColor: '#f8fafc' }}>
        <div className="container py-lg-3">
          <div className="text-center mb-4">
            <span className="text-uppercase fw-bold small" style={{ color: '#7a1c38', letterSpacing: '1.5px' }}>
              Frequently Asked Questions
            </span>
            <h2 className="fw-bold mt-2" style={{ color: '#001f4d' }}>
              Everything You Need to Know
            </h2>
          </div>

          <div className="mx-auto" style={{ maxWidth: '860px' }}>
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div className="card border-0 shadow-sm rounded-3 mb-2 overflow-hidden" key={item.q}>
                  <button
                    type="button"
                    className="btn text-start w-100 p-3 d-flex justify-content-between align-items-center fw-semibold bg-white text-dark"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <span className="ms-2 fs-5">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className="px-3 pb-3 pt-1 text-secondary small bg-white border-top">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer & Exact Disclaimer */}
      <footer className="text-white py-5 pb-5 mb-4 mb-lg-0" style={{ backgroundColor: '#001538' }}>
        <div className="container">
          <div className="row g-4 align-items-center pb-4 border-bottom border-white border-opacity-25">
            <div className="col-lg-6">
              <h4 className="fw-bold mb-1">Godrej Blue — New Alipore, Kolkata</h4>
              <p className="small mb-0" style={{ color: '#bfdbfe' }}>
                B.L. Saha Road, New Alipore, Kolkata – 700053 | WBRERA/P/KOL/2024/002211
              </p>
            </div>
            <div className="col-lg-6 d-flex flex-wrap gap-2 justify-content-lg-end">
              <button
                type="button"
                className="btn btn-light btn-sm fw-semibold"
                onClick={() => onOpenModal('enquiry')}
              >
                Schedule Site Visit
              </button>
              <button
                type="button"
                className="btn btn-outline-light btn-sm fw-semibold"
                onClick={() => onOpenModal('brochure')}
              >
                Download Brochure
              </button>
              <a
                href="/blog"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate('/blog');
                  }
                }}
                className="btn btn-outline-light btn-sm fw-semibold"
              >
                Blog
              </a>
              <a
                href="/admin"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate('/admin');
                  }
                }}
                className="btn btn-outline-secondary btn-sm text-white-50"
              >
                Admin
              </a>
            </div>
          </div>

          <div className="pt-4 small" style={{ color: '#cbd5e1', lineHeight: 1.7 }}>
            <strong className="text-white">Disclaimer:</strong> Information on this site is based on the official brochure
            and the WBRERA registration, and is subject to change. Official website: godrejproperties.com.
          </div>
          <div className="pt-2 small" style={{ color: '#94a3b8', lineHeight: 1.6 }}>
            <strong className="text-white">Privacy &amp; Analytics Notice:</strong> This site logs page views
            (timestamp, URL, referrer), a salted SHA-256 hash of your IP address, and approximate city-level location
            via a local GeoLite2 database. No full IP addresses are stored permanently in analytics, and raw analytics
            data is automatically deleted after 60 days.
          </div>
        </div>
      </footer>
    </>
  );
}
