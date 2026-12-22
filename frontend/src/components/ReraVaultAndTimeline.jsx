import React from 'react';

const RERA_DOCS = [
  {
    title: 'WBRERA Project Registration',
    code: 'WBRERA/P/KOL/2024/002211',
    status: 'Registered (rera.wb.gov.in)',
    actionLabel: 'Verify Portal ↗',
    href: 'https://rera.wb.gov.in',
  },
  {
    title: 'Official Brochure & Payment Schedule',
    code: '3 & 4 BHK Specs + 16-Milestone Plan',
    status: 'Available on Request',
    actionLabel: 'Download PDF',
    modalMode: 'brochure',
  },
  {
    title: 'Possession & Handover Timeline',
    code: 'Verify live schedule on WBRERA',
    status: 'To be confirmed by GPL',
    actionLabel: 'Request Update',
    modalMode: 'enquiry',
  },
];

export default function ReraVaultAndTimeline({ onOpenModal }) {
  return (
    <section id="rera-vault" className="py-5" style={{ backgroundColor: '#f8fafc' }}>
      <div className="container py-lg-3">
        <div className="row g-4 align-items-center">
          <div className="col-lg-4 text-center">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <img
                src="/landing_page/assets/img/updated_rera_qr.png"
                alt="WBRERA registration QR code WBRERA/P/KOL/2024/002211 for Godrej Blue"
                className="mx-auto mb-3"
                width="160"
                height="160"
                loading="lazy"
                decoding="async"
                style={{ width: '160px', height: '160px', objectFit: 'contain' }}
              />
              <div className="fw-bold small" style={{ color: '#061838' }}>
                WBRERA/P/KOL/2024/002211
              </div>
              <a
                href="https://rera.wb.gov.in"
                target="_blank"
                rel="noreferrer"
                className="small text-decoration-none mt-1 d-inline-block"
              >
                Verify on rera.wb.gov.in ↗
              </a>
            </div>
          </div>

          <div className="col-lg-8">
            <span className="chapter-eyebrow">Chapter 07 • Statutory Transparency</span>
            <h2 className="font-editorial display-6 fw-bold mt-2 mb-3" style={{ color: '#061838' }}>
              WBRERA Compliance &amp; Document Vault
            </h2>

            <div className="row g-3">
              {RERA_DOCS.map((doc) => (
                <div className="col-md-4" key={doc.title}>
                  <div className="p-3 bg-white rounded-3 border shadow-sm h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="fw-bold text-dark small">{doc.title}</div>
                      <div className="small text-muted mt-1">{doc.code}</div>
                    </div>
                    <div className="mt-3 pt-2 border-top d-flex flex-column gap-2 align-items-start">
                      <span className="badge bg-success-subtle text-success">{doc.status}</span>
                      {doc.href ? (
                        <a
                          href={doc.href}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-sm btn-outline-primary"
                        >
                          {doc.actionLabel}
                        </a>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => onOpenModal(doc.modalMode || 'brochure')}
                        >
                          {doc.actionLabel}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
