import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { saveLeadToBackend } from "../config/api";

export default function EnquiryModal({ mode, onClose }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!mode) return null;
  const isBrochure = mode === "brochure";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.replace(/\D/g, "");

    if (!/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(cleanName)) {
      return setError("Please enter a valid name (alphabets and spaces only).");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      return setError("Please enter a valid email address.");
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone) || /^(\d)\1+$/.test(cleanPhone) || cleanPhone === "9876543210") {
      return setError("Please enter a valid 10-digit Indian mobile number.");
    }

    setSubmitting(true);
    const parts = cleanName.split(" ");
    const lastName = parts.pop();
    const firstName = parts.join(" ");

    const { leadId } = await saveLeadToBackend({
      name: cleanName,
      firstName,
      lastName,
      email: cleanEmail,
      phone: `+91 ${cleanPhone}`,
      rawMobile: cleanPhone,
      countryCode: "+91",
      country: "India",
      actionType: isBrochure ? "brochure" : "enquiry",
      downloadBrochure: isBrochure,
      whatsappConsent: whatsapp,
      landingPageURL: window.location.href,
    });

    setSubmitting(false);
    onClose();
    navigate(`/thankyou?sub_id=${encodeURIComponent(leadId)}${isBrochure ? "&brochure=brochure" : ""}`);
  }

  return (
    <div className="gb-modal-backdrop" onClick={onClose}>
      <div className="gb-modal-dialog" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
        <div className="p-4 d-flex justify-content-between align-items-start" style={{ background: "#076291", color: "#fff" }}>
          <div>
            <h2 className="h5 text-white fw-bold mb-1">
              {isBrochure ? "Download Official Brochure" : "Enquire Now"}
            </h2>
            <p className="small mb-0" style={{ color: "rgba(255,255,255,0.85)" }}>
              {isBrochure ? "Fill in your details to unlock the 38-page PDF brochure." : "Share your details and our team will reach out shortly."}
            </p>
          </div>
          <button type="button" className="btn-close btn-close-white" onClick={onClose} />
        </div>

        <form onSubmit={handleSubmit} className="p-4 d-flex flex-column gap-3">
          {error && <div className="alert alert-danger py-2 small mb-0">{error}</div>}
          <div>
            <label className="form-label small fw-bold">Full Name*</label>
            <input type="text" className="form-control" placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className="form-label small fw-bold">Email Address*</label>
            <input type="email" className="form-control" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="form-label small fw-bold">Mobile Number (+91)*</label>
            <input type="tel" className="form-control" placeholder="10-digit mobile number" maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} required />
          </div>
          <div className="form-check">
            <input className="form-check-input" type="checkbox" id="waOptReact" checked={whatsapp} onChange={(e) => setWhatsapp(e.target.checked)} />
            <label className="form-check-label small text-muted" htmlFor="waOptReact">
              Receive project updates &amp; floor plans on WhatsApp.
            </label>
          </div>
          <button type="submit" disabled={submitting} className="btn text-white fw-bold py-2" style={{ background: "#076291" }}>
            {submitting ? "Submitting..." : isBrochure ? "SUBMIT & DOWNLOAD BROCHURE" : "SUBMIT ENQUIRY"}
          </button>
        </form>
      </div>
    </div>
  );
}
