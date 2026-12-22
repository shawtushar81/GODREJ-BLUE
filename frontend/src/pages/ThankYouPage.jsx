import React from 'react';
import SeoHead from '../components/SeoHead';
import projectData from '../data/project.json';

export default function ThankYouPage({ onNavigate }) {
  const search = typeof window !== 'undefined' ? window.location.search : '';
  const params = new URLSearchParams(search);
  const subId = params.get('sub_id') || 'CONFIRMED';
  const wantsBrochure = params.get('brochure') === '1';
  const brochureUrl = projectData.meta?.stage_0_authorization?.brochure_url || null;

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center p-3"
      style={{ background: 'linear-gradient(135deg, #001538 0%, #0a3b7a 100%)' }}
    >
      <SeoHead noIndex routeKey="/thank-you" />
      <div className="card border-0 shadow-lg rounded-4 p-4 p-md-5 text-center bg-white" style={{ maxWidth: '560px', width: '100%' }}>
        <div
          className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle text-white"
          style={{ width: '72px', height: '72px', backgroundColor: '#16a34a', fontSize: '32px' }}
        >
          ✓
        </div>
        <h1 className="h2 fw-bold mb-2" style={{ color: '#001f4d' }}>
          Thank You for Your Interest!
        </h1>
        <p className="text-secondary mb-3">
          Your enquiry has been shared with the <strong>Godrej Properties sales team</strong>, who will connect with you shortly.
        </p>

        <div className="p-3 rounded-3 bg-light border mb-4 small">
          <div>
            <span className="text-muted">Reference ID: </span>
            <strong className="text-dark">{subId}</strong>
          </div>
          <div className="text-muted mt-1">{projectData.project.rera.registration_number}</div>
        </div>

        <div className="d-grid gap-2">
          {wantsBrochure && brochureUrl ? (
            <a
              href={brochureUrl}
              target="_blank"
              rel="noreferrer"
              className="btn text-white fw-semibold py-2"
              style={{ backgroundColor: '#7a1c38' }}
            >
              View Brochure (Supplied by Godrej Properties)
            </a>
          ) : wantsBrochure ? (
            <div className="alert alert-info small mb-2">
              Brochure link to be confirmed by Godrej Properties. The Godrej Properties sales team will share it with you directly.
            </div>
          ) : null}
          <button
            type="button"
            className="btn btn-outline-primary fw-semibold py-2"
            onClick={() => (onNavigate ? onNavigate('/') : (window.location.href = '/'))}
          >
            ← Back to Project Website
          </button>
        </div>
      </div>
    </div>
  );
}
