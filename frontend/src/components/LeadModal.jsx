import React, { useState, useEffect } from 'react';
import { apiUrl } from '../config/api';

const COUNTRY_OPTIONS = [
  { code: '+91', label: 'India (+91)', country: 'India' },
  { code: '+971', label: 'UAE (+971)', country: 'United Arab Emirates' },
  { code: '+1', label: 'USA/Canada (+1)', country: 'United States' },
  { code: '+44', label: 'UK (+44)', country: 'United Kingdom' },
  { code: '+65', label: 'Singapore (+65)', country: 'Singapore' },
  { code: '+61', label: 'Australia (+61)', country: 'Australia' },
];

export default function LeadModal({ isOpen, mode = 'enquiry', onClose, onNavigate }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [whatsappConsent, setWhatsappConsent] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError('');
      setSubmitting(false);
    }
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const isBrochure = mode === 'brochure';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.replace(/\D/g, '');

    if (!cleanFirst) {
      setError('Please enter your first name.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!cleanPhone || cleanPhone.length < 7 || cleanPhone.length > 15) {
      setError('Please enter a valid mobile number (7-15 digits).');
      return;
    }

    setSubmitting(true);

    const selectedCountry =
      COUNTRY_OPTIONS.find((c) => c.code === countryCode)?.country || 'India';
    const fullName = [cleanFirst, cleanLast].filter(Boolean).join(' ');
    const fullPhone = `${countryCode} ${cleanPhone}`;
    const fallbackId = `LEAD_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;

    const payload = {
      name: fullName,
      firstName: cleanFirst,
      lastName: cleanLast,
      email: cleanEmail,
      phone: fullPhone,
      rawMobile: cleanPhone,
      countryCode,
      country: selectedCountry,
      actionType: isBrochure ? 'brochure' : 'enquiry',
      downloadBrochure: isBrochure,
      download_file_type: isBrochure ? 'Brochure' : 'Enquiry',
      whatsappConsent,
      projCode: 'GODREJ_BLUE_KOL',
      addCode: 'REACT_WEB',
      landingPageURL: window.location.href,
    };

    let subId = fallbackId;

    try {
      const res = await fetch(apiUrl('/api/enquiry'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.Id || data?.leadId) {
          subId = data.Id || data.leadId;
        }
      }
    } catch {
      // Fallback handled via localStorage below
    }

    try {
      const existing = JSON.parse(localStorage.getItem('godrej_blue_leads') || '[]');
      existing.unshift({ ...payload, Id: subId, submitted_at: new Date().toISOString() });
      localStorage.setItem('godrej_blue_leads', JSON.stringify(existing.slice(0, 50)));
    } catch {
      // Ignore storage quota errors
    }

    setSubmitting(false);
    onClose();
    const target = `/thankyou?sub_id=${encodeURIComponent(subId)}&brochure=${isBrochure ? '1' : '0'}`;
    if (onNavigate) {
      onNavigate(target);
    } else {
      window.location.href = target;
    }
  }

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        style={{ backgroundColor: 'rgba(10, 20, 40, 0.72)', zIndex: 1055 }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '14px', overflow: 'hidden' }}>
            <div
              className="modal-header text-white border-0"
              style={{ background: 'linear-gradient(135deg, #001f4d 0%, #0a3b7a 100%)', padding: '18px 22px' }}
            >
              <div>
                <h5 className="modal-title fw-bold mb-1">
                  {isBrochure ? 'Download Official Brochure' : 'Enquire Now — Godrej Blue'}
                </h5>
                <small style={{ color: '#dbeafe' }}>
                  BL Saha Road, New Alipore, Kolkata | 3 & 4 BHK Residences
                </small>
              </div>
              <button
                type="button"
                className="btn-close btn-close-white"
                aria-label="Close"
                onClick={onClose}
              />
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="modal-body p-4 bg-white">
                {error && (
                  <div className="alert alert-danger py-2 px-3 small mb-3" role="alert">
                    {error}
                  </div>
                )}

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label small fw-semibold text-dark">First Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="First Name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold text-dark">Last Name</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Last Name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Email Address *</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Mobile Number *</label>
                  <div className="input-group">
                    <select
                      className="form-select"
                      style={{ maxWidth: '140px' }}
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                    >
                      {COUNTRY_OPTIONS.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      className="form-control"
                      placeholder="10-digit Mobile Number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-check mb-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="whatsappConsentCheck"
                    checked={whatsappConsent}
                    onChange={(e) => setWhatsappConsent(e.target.checked)}
                  />
                  <label className="form-check-label small text-muted" htmlFor="whatsappConsentCheck">
                    I authorize Godrej Blue & representatives to contact me via Call, SMS, Email, or WhatsApp.
                  </label>
                </div>
              </div>

              <div className="modal-footer border-0 bg-light px-4 py-3">
                <button
                  type="submit"
                  className="btn w-100 text-white fw-semibold py-2"
                  disabled={submitting}
                  style={{ backgroundColor: '#002e6e', borderRadius: '8px' }}
                >
                  {submitting
                    ? 'Submitting...'
                    : isBrochure
                    ? 'Submit & Download Brochure'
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
