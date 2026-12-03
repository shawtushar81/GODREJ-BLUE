import React from "react";

export default function HeroAndOverview({ onOpenModal }) {
  return (
    <>
      <section id="top" className="position-relative">
        <img
          src="/landing_page/assets/images/blue_desk_30.webp"
          className="img-fluid w-100 d-none d-md-block"
          alt="Godrej Blue New Alipore Kolkata 3 & 4 BHK Luxury Residences"
        />
        <img
          src="/landing_page/assets/images/blue_mob_30.webp"
          className="img-fluid w-100 d-md-none"
          alt="Godrej Blue New Alipore Kolkata Mobile Banner"
        />
      </section>

      <section id="overview" style={{ background: "#0a2540", color: "#fff", padding: "75px 0" }}>
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-5 text-center">
              <img
                src="/landing_page/assets/images/victoria_image_400x405.jpg"
                alt="South Kolkata Heritage & Godrej Blue New Alipore"
                className="img-fluid rounded shadow"
                style={{ maxHeight: 380, objectFit: "cover" }}
              />
            </div>
            <div className="col-lg-7">
              <span className="prd-badge">WBRERA/P/KOL/2024/002211 &bull; BL Saha Road, New Alipore</span>
              <h1 className="fw-bold mb-3" style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", color: "#fff" }}>
                Godrej Blue, New Alipore, Kolkata
              </h1>
              <h2 className="h4 mb-3" style={{ color: "#e2e8f0", fontWeight: 500 }}>
                The calm waters beckon you to discover luxury living in South Kolkata
              </h2>
              <p style={{ color: "rgba(255,255,255,0.86)", lineHeight: 1.8 }}>
                Sprawling across 7.44 acres with 70%+ open green landscapes and a serene 0.8-acre natural pond,
                Godrej Blue brings ultra-luxury 3 &amp; 4 BHK waterfront residences to 82/1, BL Saha Road, New Alipore.
              </p>
              <div className="d-flex flex-wrap gap-3 mt-4">
                <button
                  type="button"
                  className="btn fw-bold px-4 py-2"
                  style={{ background: "#c5a059", color: "#0a2540" }}
                  onClick={() => onOpenModal("brochure")}
                >
                  Download Brochure
                </button>
                <button
                  type="button"
                  className="btn btn-outline-light fw-bold px-4 py-2"
                  onClick={() => onOpenModal("enquire")}
                >
                  Schedule Site Visit
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="highlights" style={{ background: "#ffffff", padding: "75px 0" }}>
        <div className="container text-center">
          <span className="prd-badge">Presenting Club by the Calm Waters</span>
          <h2 className="fw-bold mb-3" style={{ color: "#0a2540" }}>
            Luxurious Indulgences for Every Aspect of Life
          </h2>
          <p className="text-muted mx-auto mb-5" style={{ maxWidth: 720 }}>
            Godrej Blue offers curated lifestyle amenities across Ground, Podium, Pondside, and the 18,000+ sq.ft. Clubhouse.
          </p>
          <div className="row g-4 justify-content-center">
            <div className="col-md-4">
              <div className="prd-card h-100">
                <img src="/landing_page/assets/images/amenities_icon_5_pondside.png" alt="5+ Pondside Amenities" style={{ height: 64 }} className="mb-3" />
                <h3 className="h5 fw-bold" style={{ color: "#0a2540" }}>5+ Pondside Amenities</h3>
                <p className="text-muted small mb-0">Waterfront promenade, viewing decks, and serene reflexology trails.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="prd-card h-100">
                <img src="/landing_page/assets/images/amenities_icon_15_clubhouse.png" alt="15+ Clubhouse Amenities" style={{ height: 64 }} className="mb-3" />
                <h3 className="h5 fw-bold" style={{ color: "#0a2540" }}>15+ Clubhouse Amenities</h3>
                <p className="text-muted small mb-0">Infinity-edge pool, indoor temperature-controlled pool, gym, and banquet lounge.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="prd-card h-100">
                <img src="/landing_page/assets/images/amenities_icon_20_podium.png" alt="20+ Podium Amenities" style={{ height: 64 }} className="mb-3" />
                <h3 className="h5 fw-bold" style={{ color: "#0a2540" }}>20+ Podium Amenities</h3>
                <p className="text-muted small mb-0">Vehicle-free elevated podium with sports courts, yoga lawns, and kids play parks.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
