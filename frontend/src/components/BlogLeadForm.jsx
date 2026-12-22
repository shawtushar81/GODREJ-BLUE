import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { apiUrl } from '../config/api';

function createRequestId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `blog_req_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export default function BlogLeadForm({
  post,
  placement = 'End of Article',
  defaultLocation = 'New Alipore',
}) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [configuration, setConfiguration] = useState('3 BHK');
  const [timeline, setTimeline] = useState('Within 3 Months');
  const [preferredLocation, setPreferredLocation] = useState(defaultLocation);
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState(null);
  const requestIdRef = useRef(createRequestId());

  const articleTitle = post?.title || 'Godrej Blue Kolkata';
  const articleSlug = post?.slug || '';
  const primaryKeyword = post?.primary_keyword || '';
  const articleUrl = articleSlug
    ? `https://godrejblue.co/blog/${articleSlug}`
    : typeof window !== 'undefined'
    ? window.location.href
    : 'https://godrejblue.co/blog';

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setError('');

    const cleanName = fullName.trim();
    const cleanPhone = mobile.replace(/\D/g, '');
    const cleanEmail = email.trim();

    if (!cleanName || cleanName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!cleanPhone || cleanPhone.length < 7 || cleanPhone.length > 15) {
      setError('Please enter a valid mobile number (7–15 digits).');
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }
    if (!consent) {
      setError('Please accept the Consent to Contact before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: cleanName,
        rawMobile: cleanPhone,
        phone: `+91 ${cleanPhone}`,
        countryCode: '+91',
        country: 'India',
        email: cleanEmail,
        actionType: 'enquiry',
        downloadBrochure: false,
        consent: true,
        dpdpConsent: true,
        whatsappConsent: true,
        hp_field: honeypot,
        requestId: requestIdRef.current,
        campaignName: 'Godrej Blue Blog Campaign',
        sourceArticleTitle: articleTitle,
        sourceArticleSlug: articleSlug,
        sourceArticleUrl: articleUrl,
        primaryKeyword,
        formPlacement: placement,
        preferredConfiguration: configuration,
        buyingTimeline: timeline,
        preferredLocation: preferredLocation.trim() || defaultLocation,
        landingPageURL: typeof window !== 'undefined' ? window.location.href : articleUrl,
      };

      const res = await fetch(apiUrl('/api/enquiry'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success || !data.savedToDatabase) {
        setError(data.message || 'Unable to submit your enquiry right now. Please try again.');
        return;
      }

      setSubmittedRef(data.leadId || data.Id || 'CONFIRMED');
      requestIdRef.current = createRequestId();
      setFullName('');
      setMobile('');
      setEmail('');
      setConsent(false);
    } catch {
      setError('Network error while submitting your enquiry. Your details are preserved—please retry.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedRef) {
    return (
      <div
        className="card border-0 shadow-sm rounded-4 p-4 my-4"
        style={{ backgroundColor: '#f0fdf4', borderLeft: '4px solid #16a34a' }}
        role="status"
      >
        <h3 className="h5 fw-bold mb-1" style={{ color: '#14532d' }}>
          Thank You! Your Enquiry Is Confirmed
        </h3>
        <p className="small text-secondary mb-2">
          Our sales advisory team has received your request regarding <strong>{articleTitle}</strong> and will reach out shortly.
        </p>
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <small className="text-muted">Reference ID: <strong>{submittedRef}</strong></small>
          <button
            type="button"
            className="btn btn-sm btn-outline-success fw-semibold"
            onClick={() => setSubmittedRef(null)}
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <section
      className="card border-0 shadow-sm rounded-4 p-4 my-4"
      style={{ backgroundColor: '#f8fafc', borderTop: '4px solid #002e6e' }}
      aria-label={`Enquiry form (${placement})`}
    >
      <div className="mb-3">
        <span className="text-uppercase fw-bold small" style={{ color: '#7a1c38', letterSpacing: '1px' }}>
          Godrej Blue • New Alipore, Kolkata
        </span>
        <h3 className="h4 fw-bold mt-1 mb-1" style={{ color: '#001f4d' }}>
          {placement === 'Inline'
            ? 'Request Floor Plans & Cost Sheet'
            : 'Request Latest Price List, Floor Plans & Site Visit'}
        </h3>
        <p className="small text-secondary mb-0">
          WBRERA Reg: <strong>WBRERA/P/KOL/2024/002211</strong> &bull; Share your preferences below for official brochure &amp; availability details.
        </p>
      </div>

      {error && (
        <div className="alert alert-danger py-2 px-3 small mb-3" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Honeypot anti-spam field */}
        <div style={{ position: 'absolute', left: '-9999px', opacity: 0, pointerEvents: 'none' }} aria-hidden="true">
          <label>
            Leave this field blank
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </label>
        </div>

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold text-dark">Full Name *</label>
            <input
              type="text"
              className="form-control bg-white"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-dark">Mobile Number *</label>
            <input
              type="tel"
              inputMode="numeric"
              className="form-control bg-white"
              placeholder="10-digit mobile number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-dark">Email Address (Optional)</label>
            <input
              type="email"
              className="form-control bg-white"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-dark">Preferred Location</label>
            <input
              type="text"
              className="form-control bg-white"
              value={preferredLocation}
              onChange={(e) => setPreferredLocation(e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-dark">Preferred Configuration</label>
            <select
              className="form-select bg-white"
              value={configuration}
              onChange={(e) => setConfiguration(e.target.value)}
              disabled={submitting}
            >
              <option value="3 BHK">3 BHK</option>
              <option value="4 BHK">4 BHK</option>
              <option value="Not Sure">Not Sure</option>
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-dark">Buying Timeline</label>
            <select
              className="form-select bg-white"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              disabled={submitting}
            >
              <option value="Immediately">Immediately</option>
              <option value="Within 3 Months">Within 3 Months</option>
              <option value="3–6 Months">3–6 Months</option>
              <option value="Just Exploring">Just Exploring</option>
            </select>
          </div>

          <div className="col-12">
            <div className="form-check">
              <input
                id={`consent-${placement.replace(/\s+/g, '-').toLowerCase()}`}
                type="checkbox"
                className="form-check-input"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                disabled={submitting}
                required
              />
              <label
                htmlFor={`consent-${placement.replace(/\s+/g, '-').toLowerCase()}`}
                className="form-check-label small text-secondary"
              >
                I agree to be contacted by the authorised sales team regarding the requested Godrej Blue property information, floor plans, and pricing, in accordance with the{' '}
                <Link to="/privacy-policy" className="fw-semibold text-decoration-underline">
                  Privacy Policy
                </Link>
                .
              </label>
            </div>
          </div>

          <div className="col-12">
            <button
              type="submit"
              className="btn text-white fw-semibold px-4 py-2"
              style={{ backgroundColor: '#7a1c38' }}
              disabled={submitting}
            >
              {submitting ? 'Submitting Enquiry...' : 'Request Official Details →'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
