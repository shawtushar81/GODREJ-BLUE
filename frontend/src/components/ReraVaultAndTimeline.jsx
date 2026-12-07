import React from 'react';

const RERA_DOCS = [
  { title: 'WBRERA Registration', code: 'WBRERA/P/KOL/2024/002211', status: 'Registered (rera.wb.gov.in)' },
  { title: 'Project Brochure & Specifications', code: 'Reference Brochure', status: 'To be confirmed by Godrej Properties' },
];

const TIMELINE_MILESTONES = [
  { phase: 'WBRERA Registration', period: 'WBRERA/P/KOL/2024/002211', status: 'Verify on rera.wb.gov.in' },
  { phase: 'Construction & Possession Schedule', period: 'To be confirmed', status: 'To be confirmed by Godrej Properties' },
];

export default function ReraVaultAndTimeline({ onOpenModal }) {
  return (
    <>
      {/* WBRERA Compliance & Document Vault */}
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
                <div className="fw-bold small" style={{ color: '#001f4d' }}>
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
              <span className="text-uppercase fw-bold small" style={{ color: '#7a1c38', letterSpacing: '1.5px' }}>
                100% Statutory Transparency
              </span>
              <h2 className="fw-bold mt-2 mb-3" style={{ color: '#001f4d' }}>
                WBRERA Compliance &amp; Document Vault
              </h2>

              <div className="row g-3">
                {RERA_DOCS.map((doc) => (
                  <div className="col-md-6" key={doc.title}>
                    <div className="p-3 bg-white rounded-3 border shadow-sm h-100 d-flex flex-column justify-content-between">
                      <div>
                        <div className="fw-bold text-dark">{doc.title}</div>
                        <div className="small text-muted">{doc.code}</div>
                      </div>
                      <div className="d-flex justify-content-between align-items-center mt-3">
                        <span className="badge bg-success-subtle text-success">{doc.status}</span>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => onOpenModal('brochure')}
                        >
                          Access
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Construction Timeline */}
      <section id="construction-status" className="py-5 bg-white">
        <div className="container py-lg-3">
          <div className="text-center mb-4">
            <span className="text-uppercase fw-bold small" style={{ color: '#7a1c38', letterSpacing: '1.5px' }}>
              Project Progress
            </span>
            <h2 className="fw-bold mt-2" style={{ color: '#001f4d' }}>
              Construction Timeline &amp; Handover Roadmap
            </h2>
          </div>

          <div className="row g-3 justify-content-center">
            {TIMELINE_MILESTONES.map((m) => (
              <div className="col-md-6" key={m.phase}>
                <div className="card card-interactive h-100 border-0 shadow-sm rounded-4 p-4" style={{ backgroundColor: '#f8fafc' }}>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="badge bg-primary">{m.period}</span>
                    <span className="small fw-semibold text-muted">{m.status}</span>
                  </div>
                  <h3 className="h6 fw-bold mb-0" style={{ color: '#001f4d' }}>{m.phase}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
