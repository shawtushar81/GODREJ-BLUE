import React, { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";

export default function ThankYouPage() {
  const [params] = useSearchParams();
  const subId = params.get("sub_id") || "CONFIRMED";
  const isBrochure = params.get("brochure") === "brochure";

  useEffect(() => {
    if (isBrochure) {
      const a = document.createElement("a");
      a.href = "/landing_page/assets/godrej_blue_brochure.pdf";
      a.download = "Godrej_Blue_Kolkata_Brochure.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  }, [isBrochure]);

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-4" style={{ background: "#f8fafc" }}>
      <div className="prd-card text-center" style={{ maxWidth: 560 }}>
        <div className="mb-3" style={{ fontSize: 42 }}>&#9989;</div>
        <h1 className="h3 fw-bold mb-2" style={{ color: "#0a2540" }}>
          {isBrochure ? "Your Brochure Is Downloading!" : "Thank You for Your Enquiry!"}
        </h1>
        <p className="text-muted mb-3">
          Reference ID: <code className="fw-bold">{subId}</code>
        </p>
        <p className="small text-muted mb-4">
          {isBrochure
            ? "Your 38-page Godrej Blue Kolkata Official Brochure download should start automatically."
            : "Our dedicated sales advisor will contact you shortly with pricing, floor plans, and site visit slots."}
        </p>
        <div className="d-flex justify-content-center gap-2 flex-wrap">
          {isBrochure && (
            <a href="/landing_page/assets/godrej_blue_brochure.pdf" download="Godrej_Blue_Kolkata_Brochure.pdf" className="btn text-white fw-bold" style={{ background: "#076291" }}>
              Download Brochure PDF Again
            </a>
          )}
          <Link to="/" className="btn btn-outline-secondary fw-bold">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
