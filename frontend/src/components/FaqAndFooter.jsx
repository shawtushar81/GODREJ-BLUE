import React, { useState } from 'react';
import { HOMEPAGE_FAQS as FAQS } from '../data/homepageFaqs';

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
                width="200"
                height="60"
                loading="lazy"
                decoding="async"
                style={{ maxWidth: '200px', width: '100%', height: 'auto' }}
              />
            </div>
            <div className="col-lg-9">
              <span className="chapter-eyebrow">Legacy of Trust Since 1897</span>
              <h2 className="font-editorial display-6 fw-bold mt-2 mb-3" style={{ color: '#061838' }}>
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
      <section id="faq" className="py-5" style={{ backgroundColor: 'var(--gb-surface-ivory)' }}>
        <div className="container py-lg-3">
          <div className="text-center mb-4">
            <span className="chapter-eyebrow">Frequently Asked Questions</span>
            <h2 className="font-editorial display-6 fw-bold mt-2" style={{ color: '#061838' }}>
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

      {/* Bottom Funnel Conversion Banner */}
      <section
        className="py-5 text-white"
        style={{ background: 'linear-gradient(135deg, #0a2558 0%, #061838 60%, #3b0d1e 100%)' }}
      >
        <div className="container py-lg-2">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <span
                className="badge rounded-pill px-3 py-2 mb-2 fw-semibold"
                style={{ backgroundColor: 'rgba(201, 162, 77, 0.18)', color: '#fde68a', border: '1px solid rgba(201, 162, 77, 0.4)' }}
              >
                Final Step • Private Site Tour &amp; Cost Sheet
              </span>
              <h2 className="font-editorial display-6 fw-bold text-white mb-2">
                Ready to Walk the Pondside Residences in Person?
              </h2>
              <p className="mb-0" style={{ color: '#dbeafe' }}>
                Book a guided visit at 82/1 B.L. Saha Road, New Alipore, or download the official brochure with verified 3 &amp; 4 BHK floor plans and 16-milestone payment schedule.
              </p>
            </div>
            <div className="col-lg-4 d-flex flex-wrap gap-2 justify-content-lg-end">
              <button
                type="button"
                className="btn btn-lg text-white fw-semibold px-4"
                style={{ backgroundColor: '#7a1c38' }}
                onClick={() => onOpenModal('enquiry')}
              >
                Book Private Site Visit →
              </button>
              <button
                type="button"
                className="btn btn-lg btn-outline-light fw-semibold px-4"
                onClick={() => onOpenModal('brochure')}
              >
                Get Brochure PDF
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer & Exact Disclaimer */}
      <footer className="text-white py-5 pb-5 mb-4 mb-lg-0" style={{ backgroundColor: '#040f24' }}>
        <div className="container">
          <div className="row g-4 align-items-center pb-4 border-bottom border-white border-opacity-25">
            <div className="col-lg-6">
              <p className="h5 fw-bold mb-1 text-white">Godrej Blue — New Alipore, Kolkata</p>
              <p className="small mb-0" style={{ color: '#dbeafe' }}>
                B.L. Saha Road, New Alipore, Kolkata | WBRERA/P/KOL/2024/002211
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
                href="/godrej-blue"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate('/godrej-blue');
                  }
                }}
                className="btn btn-outline-light btn-sm fw-semibold"
              >
                Guides
              </a>
            </div>
          </div>

          <div className="pt-4 small" style={{ color: '#e2e8f0', lineHeight: 1.7 }}>
            <strong className="text-white">Disclaimer:</strong> Information on this site is based on the official brochure
            and the WBRERA registration, and is subject to change. Official website: godrejproperties.com.{' '}
            <a
              href="/privacy-policy"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/privacy-policy');
                }
              }}
              className="text-white text-decoration-underline ms-1"
            >
              Privacy Policy
            </a>
          </div>
          <div className="pt-2 small" style={{ color: '#cbd5e1', lineHeight: 1.6 }}>
            <strong className="text-white">Tracking Notice:</strong> This website logs basic page-view analytics
            (IST timestamp, page URL, referrer, IP address, and browser user agent) to monitor site traffic and
            security. Known bots are excluded, and raw visitor logs are automatically deleted after 60 days.
          </div>
        </div>
      </footer>
    </>
  );
}
