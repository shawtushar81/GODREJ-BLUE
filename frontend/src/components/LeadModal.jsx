import React, { useState, useEffect, useRef } from 'react';
import { apiUrl } from '../config/api';

const LEAD_RECIPIENT = 'Godrej Properties sales team';

const COUNTRY_OPTIONS = [
  { code: '+91', label: 'India (+91)', country: 'India' },
  { code: '+971', label: 'UAE (+971)', country: 'United Arab Emirates' },
  { code: '+1', label: 'USA/Canada (+1)', country: 'United States' },
  { code: '+44', label: 'UK (+44)', country: 'United Kingdom' },
  { code: '+65', label: 'Singapore (+65)', country: 'Singapore' },
  { code: '+61', label: 'Australia (+61)', country: 'Australia' },
];

function createRequestId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export default function LeadModal({ isOpen, mode = 'enquiry', onClose, onNavigate }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');
  // DPDP Act 2023: Affirmative, opt-in consent must not be pre-checked (flagged for legal review)
  const [dpdpConsent, setDpdpConsent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const requestIdRef = useRef(createRequestId());

  useEffect(() => {
    if (isOpen) {
      setError('');
      setSubmitting(false);
      requestIdRef.current = createRequestId();
    }
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const isBrochure = mode === 'brochure';

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setError('');

    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const cleanPhone = phone.replace(/\D/g, '');

    if (!cleanFirst || cleanFirst.length < 2) {
      setError('Please enter your first name.');
      return;
    }
    if (!cleanPhone || cleanPhone.length < 7 || cleanPhone.length > 15) {
      setError('Please enter a valid mobile number (7-15 digits).');
      return;
    }
    if (!dpdpConsent) {
      setError('Please provide your consent to submit your enquiry.');
      return;
    }

    setSubmitting(true);

    const selectedCountry =
      COUNTRY_OPTIONS.find((c) => c.code === countryCode)?.country || 'India';
    const fullName = [cleanFirst, cleanLast].filter(Boolean).join(' ');
    const fullPhone = `${countryCode} ${cleanPhone}`;

    const payload = {
      name: fullName,
      firstName: cleanFirst,
      lastName: cleanLast,
      phone: fullPhone,
      rawMobile: cleanPhone,
      countryCode,
      country: selectedCountry,
      actionType: isBrochure ? 'brochure' : 'enquiry',
      downloadBrochure: isBrochure,
      download_file_type: isBrochure ? 'brochure' : 'enquiry',
      whatsappConsent: dpdpConsent,
      dpdpConsent: dpdpConsent,
      leadRecipient: LEAD_RECIPIENT,
      projCode: 'GODREJ_BLUE_KOL',
      addCode: 'REACT_WEB',
      landingPageURL: window.location.href,
      requestId: requestIdRef.current,
    };

    try {
      const res = await fetch(apiUrl('/api/enquiry'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok || !data || data.success !== true || data.savedToDatabase !== true) {
        setError(
          (data && data.message) || 'Unable to save enquiry. Please try again.'
        );
        setSubmitting(false);
        return;
      }

      const subId = data.leadId || data.Id;
      if (!subId) {
        setError('Unable to confirm your enquiry reference. Please try again.');
        setSubmitting(false);
        return;
      }

      setSubmitting(false);
      onClose();
      const target = `/thank-you?sub_id=${encodeURIComponent(subId)}&brochure=${isBrochure ? '1' : '0'}`;
      if (onNavigate) {
        onNavigate(target);
      } else {
        window.location.href = target;
      }
    } catch {
      setError('Network error while submitting your enquiry. Please check your connection and try again.');
      setSubmitting(false);
    }
  }

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        style={{
          backgroundColor: 'rgba(10, 20, 40, 0.72)',
          zIndex: 1080,
          overflowY: 'auto',
          padding: '12px',
          height: '100dvh',
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget && !submitting) onClose();
        }}
      >
        <div
          className="modal-dialog modal-dialog-centered modal-dialog-scrollable my-0 mx-auto"
          role="document"
          style={{ maxWidth: '500px', width: '100%', height: 'auto', maxHeight: 'calc(100dvh - 24px)' }}
        >
          <div
            className="modal-content border-0 shadow-lg d-flex flex-column"
            style={{ borderRadius: '14px', overflow: 'hidden', maxHeight: 'calc(100dvh - 24px)' }}
          >
            <div
              className="modal-header text-white border-0 flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #001f4d 0%, #0a3b7a 100%)', padding: '14px 18px' }}
            >
              <div>
                <h5 className="modal-title fw-bold mb-1" style={{ color: '#ffffff' }}>
                  {isBrochure ? 'Request Brochure' : 'Enquire Now — Godrej Blue'}
                </h5>
                <small style={{ color: '#dbeafe' }}>
                  BL Saha Road, New Alipore, Kolkata | 3 &amp; 4 BHK Residences
                </small>
              </div>
              <button
                type="button"
                className="btn-close btn-close-white"
                aria-label="Close"
                disabled={submitting}
                onClick={onClose}
              />
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="d-flex flex-column flex-grow-1"
              style={{ minHeight: 0 }}
            >
              <div
                className="modal-body p-3 p-sm-4 bg-white flex-grow-1"
                style={{ overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}
              >
                {error && (
                  <div className="alert alert-danger py-2 px-3 small mb-3" role="alert">
                    {error}
                  </div>
                )}

                <div className="row g-2 mb-3">
                  <div className="col-12 col-sm-6">
                    <label className="form-label small fw-semibold text-dark">First Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="First Name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      disabled={submitting}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label small fw-semibold text-dark">Last Name</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Last Name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      disabled={submitting}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Mobile Number *</label>
                  <div className="input-group">
                    <select
                      className="form-select"
                      style={{ maxWidth: '130px' }}
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      disabled={submitting}
                    >
                      {COUNTRY_OPTIONS.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      inputMode="tel"
                      className="form-control"
                      placeholder="10-digit Mobile Number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      disabled={submitting}
                      required
                    />
                  </div>
                </div>

                <div className="form-check mb-3">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="dpdpConsentCheck"
                    checked={dpdpConsent}
                    onChange={(e) => setDpdpConsent(e.target.checked)}
                    disabled={submitting}
                    required
                  />
                  <label className="form-check-label small text-dark" htmlFor="dpdpConsentCheck">
                    I consent to my name and mobile number being shared with the{' '}
                    <strong>{LEAD_RECIPIENT}</strong> for responding to my enquiry about Godrej Blue via Call, SMS, or WhatsApp. *
                  </label>
                </div>

                {/* DPDP Act 2023 Privacy Notice — flagged for legal review */}
                <div className="p-2 rounded bg-light border small text-muted" style={{ fontSize: '0.75rem', lineHeight: 1.45 }}>
                  <strong>Privacy Notice (DPDP Act, 2023 — Draft for Legal Review):</strong>{' '}
                  Data Fiduciary: Website Operator acting for the <strong>{LEAD_RECIPIENT}</strong>. Purpose:
                  Responding to your property enquiry, sharing project updates, and preventing duplicate/automated
                  submissions. Basic page-view logs (IST timestamp, page URL, referrer, IP address, user agent) are
                  automatically deleted after 60 days. You may withdraw consent or request erasure at any time by
                  contacting the <strong>{LEAD_RECIPIENT}</strong> (Contact address: To be confirmed by Godrej
                  Properties).
                </div>
              </div>

              <div
                className="modal-footer border-0 bg-light px-3 px-sm-4 py-3 flex-shrink-0"
                style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}
              >
                <button
                  type="submit"
                  className="btn w-100 text-white fw-semibold"
                  disabled={submitting}
                  style={{
                    backgroundColor: '#002e6e',
                    borderRadius: '8px',
                    minHeight: '46px',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                  }}
                >
                  {submitting
                    ? 'Submitting...'
                    : isBrochure
                    ? 'Submit Brochure Request'
                    : 'Request Call Back'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
