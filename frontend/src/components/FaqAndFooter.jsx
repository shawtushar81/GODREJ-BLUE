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
    a: 'Godrej Blue offers spacious 3 BHK (1500 to 2100 sq.ft), 4 BHK (2400 sq.ft), and 4 BHK + Servant (2900 sq.ft) luxury residences.',
  },
  {
    q: 'What is the starting price of residences at Godrej Blue?',
    a: '3 BHK starts at ₹ 2.6 Cr Onwards**, 4 BHK starts at ₹ 4 Cr Onwards**, and 4 BHK + Servant starts at ₹ 4.72 Cr Onwards**.',
  },
  {
    q: 'How large is the total land parcel?',
    a: 'The development spans 7.44 acres with 7 high-rise towers (T1–T7), a central natural pond, and over 75% open landscaped greens.',
  },
  {
    q: 'What are the key amenities at Godrej Blue?',
    a: 'Residents enjoy 40+ amenities divided into 5+ Pondside Amenities, 15+ Clubhouse Amenities, and 20+ Podium Amenities.',
  },
  {
    q: 'What is the expected possession timeline?',
    a: 'Target completion and phased handover is scheduled for July–September 2029 as per WBRERA milestones.',
  },
  {
    q: 'Which metro stations are closest to the project?',
    a: 'Rabindra Sarobar Metro and Mahanayak Uttam Kumar (Tollygunge) Metro stations are approximately 5 to 7 minutes away.',
  },
  {
    q: 'Are home loans approved by major banks?',
    a: 'Yes, major nationalized and private sector banks are empanelled for project finance and home loans.',
  },
  {
    q: 'How can I download the official brochure or book a site visit?',
    a: 'Click "Download Brochure" or "Enquire Now" anywhere on this page and submit your contact details to unlock instant brochure access and schedule a guided site tour.',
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
                alt="Godrej Properties"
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
            <strong className="text-white">Disclaimer:</strong> This website is for information purposes only and should
            not be treated as the official website of the developer. Project details, images, pricing, availability and
            specifications are indicative and may change without prior notice. Please verify the latest information,
            terms and availability before making any booking decision.
          </div>
        </div>
      </footer>
    </>
  );
}
