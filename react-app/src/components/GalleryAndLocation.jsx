import React, { useState } from "react";

const GALLERY_ITEMS = [
  { src: "/assets/blue_image/godrej-blue-banner02.webp", title: "Architectural Façade" },
  { src: "/assets/blue_image/godrej-blue-banner03.webp", title: "Grand Arrival & Podium" },
  { src: "/assets/blue_image/godrej-blue-banner04.webp", title: "Pondside Deck & Promenade" },
  { src: "/assets/blue_image/godrej-blue-banner05.webp", title: "Living & Dining Deck" },
  { src: "/assets/blue_image/godrej-blue-banner06.webp", title: "Master Bedroom Retreat" },
  { src: "/assets/blue_image/godrej-blue-banner07.webp", title: "Infinity Swimming Pool" },
  { src: "/assets/blue_image/godrej-blue-new-alipore-gallery1.webp", title: "Grand Clubhouse" },
  { src: "/assets/blue_image/godrej-blue-new-alipore-gallery2.webp", title: "Designer Living Lounge" },
  { src: "/assets/blue_image/godrej-blue-new-alipore-gallery3.webp", title: "Contemporary Kitchen" },
  { src: "/assets/blue_image/godrej-blue-new-alipore-gallery4.webp", title: "Signature Master Suite" },
  { src: "/assets/blue_image/godrej-blue-new-alipore-gallery5.webp", title: "Fitness Centre & Gym" },
  { src: "/assets/blue_image/godrej-blue-new-alipore-gallery6.webp", title: "Landscaped Greens" },
  { src: "/assets/blue_image/godrej-blue-new-alipore-gallery7.webp", title: "Twilight Skyline & Towers" },
];

const LANDMARK_CARDS = [
  {
    header: "HOSPITALS",
    items: [
      ["RSV Hospital", "0.60Km"],
      ["M.R Bangur Hospital", "1.00Km"],
      ["CMRI Hospital", "4.30Km"],
      ["B.M.Birla Heart Hospital", "4.40Km"],
    ],
  },
  {
    header: "CONNECTIVITY",
    items: [
      ["Tollygunge Metro Station", "1.30Km"],
      ["Majherhat Railway Station", "2.80Km"],
      ["Howrah Station", "12.0Km"],
      ["Domestic/International Airport", "25.7Km"],
    ],
  },
  {
    header: "SCHOOLS & INSTITUTIONS",
    items: [
      ["National Public School (ICSE)", "0.60Km"],
      ["Hirendra Leela Patranavis School (ICSE)", "1.00Km"],
      ["NSHM Knowledge Campus", "4.30Km"],
      ["M P Birla Foundation School (ICSE)", "4.40Km"],
    ],
  },
  {
    header: "MALLS",
    items: [
      ["South City Mall", "2.50Km"],
      ["Lake Mall", "3.00Km"],
      ["Quest Mall", "6.40Km"],
      ["Acropolis Mall", "7.40Km"],
    ],
  },
];

const COMMUTE_ROWS = [
  { hub: "Mahanayak Uttam Kumar Metro", cat: "Metro Station", dist: "2.1 km", time: "6 mins", mode: "E-Rickshaw / Car", modes: ["car", "metro"] },
  { hub: "Rabindra Sarobar Metro", cat: "Metro Station", dist: "3.4 km", time: "9 mins", mode: "Car / Auto", modes: ["car", "metro"] },
  { hub: "Tollygunge Club & RCGC", cat: "Recreation / Golf", dist: "2.6 km", time: "7 mins", mode: "Car", modes: ["car"] },
  { hub: "South City Mall", cat: "Lifestyle / Retail", dist: "4.8 km", time: "12 mins", mode: "Car", modes: ["car"] },
  { hub: "MR Bangur Hospital", cat: "Healthcare", dist: "3.2 km", time: "8 mins", mode: "Ambulance / Car", modes: ["car"] },
  { hub: "Sri Sri Academy", cat: "Education", dist: "2.8 km", time: "8 mins", mode: "School Bus / Car", modes: ["car", "metro"] },
  { hub: "Alipore Presidency Jail Museum", cat: "Heritage / Civic", dist: "5.1 km", time: "14 mins", mode: "Car", modes: ["car"] },
];

export default function GalleryAndLocation({ onOpenModal }) {
  const [zoomItem, setZoomItem] = useState(null);
  const [commuteFilter, setCommuteFilter] = useState("all");

  const filteredCommute = COMMUTE_ROWS.filter(
    (r) => commuteFilter === "all" || r.modes.includes(commuteFilter)
  );

  return (
    <>
      <section id="gallery" style={{ background: "#092038", color: "#fff", padding: "80px 0" }}>
        <div className="container">
          <div className="text-center mb-4">
            <span className="prd-badge">Curated Visual Experience</span>
            <h2 className="fw-bold text-white">Gallery: A Glimpse into the World of BLUE</h2>
            <p className="mx-auto mt-2" style={{ maxWidth: 780, color: "rgba(255,255,255,0.85)" }}>
              Step into the world of luxury and elegance with our curated gallery showcasing thoughtfully designed spaces, world-class amenities, and architectural brilliance.
            </p>
          </div>
          <div className="row g-3">
            {GALLERY_ITEMS.map((item) => (
              <div key={item.src} className="col-lg-4 col-md-6">
                <div className="gb-gallery-card" onClick={() => setZoomItem(item)}>
                  <img src={item.src} alt={item.title} loading="lazy" />
                  <div className="p-2 text-center" style={{ background: "#06182a", fontSize: 13, fontWeight: 700, letterSpacing: 0.5 }}>
                    {item.title}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="location" className="location-section bg-white">
        <div className="container">
          <div className="text-center mb-4">
            <span className="prd-badge">Connectivity &amp; Neighbourhood</span>
            <h2 className="fw-bold" style={{ color: "#0a2540" }}>LOCATION ADVANTAGE</h2>
          </div>
          <div className="row">
            {LANDMARK_CARDS.map((card) => (
              <div key={card.header} className="col-lg-6 col-md-6 mb-4">
                <div className="location-card">
                  <div className="location-card__header">{card.header}</div>
                  <div className="location-card__body">
                    {card.items.map(([name, dist]) => (
                      <div key={name} className="location-item">
                        <div className="location-item-left">
                          <span className="location-icon-bullet" />
                          <span className="location-name">{name}</span>
                        </div>
                        <span className="location-distance">{dist}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="rera-vault" className="prd-section prd-section-soft">
        <div className="container">
          <div className="text-center mb-4">
            <span className="prd-badge">E-E-A-T &amp; Regulatory Transparency</span>
            <h2 className="fw-bold" style={{ color: "#0a2540" }}>Verified WBRERA Compliance &amp; Document Repository</h2>
          </div>
          <div className="rera-verified-banner">
            <div>
              <div className="small fw-bold text-success text-uppercase">West Bengal Real Estate Regulatory Authority (WBRERA)</div>
              <div className="h5 fw-bold mb-0" style={{ color: "#064e3b" }}>Registration No.: <code>WBRERA/P/KOL/2024/002211</code> &bull; Active &amp; Approved</div>
            </div>
            <a href="https://rera.wb.gov.in/" target="_blank" rel="noopener noreferrer" className="btn btn-success btn-sm fw-bold">
              Verify on Official WBRERA Portal &rarr;
            </a>
          </div>
          <div className="row g-3">
            {[
              ["Sanctioned Architectural Master Layout Plan", "Approved 7.44-acre campus & tower footprint PDF."],
              ["Title Deed & Legal Non-Encumbrance Summary", "Verified legal title search & compliance dossier."],
              ["Bank Loan Approval Letters (APF)", "Approved by SBI, HDFC Bank, ICICI Bank & Axis Bank."],
              ["Standard Agreement for Sale (Sample)", "WBRERA-compliant allotment & sale agreement draft."],
            ].map(([title, desc]) => (
              <div key={title} className="col-md-6">
                <div className="doc-vault-card">
                  <div>
                    <h4 className="h6 fw-bold mb-1" style={{ color: "#0a2540" }}>{title}</h4>
                    <p className="small text-muted mb-0">{desc}</p>
                  </div>
                  <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => onOpenModal("brochure")}>Unlock PDF</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="commute-matrix" className="prd-section prd-section-light">
        <div className="container">
          <div className="text-center mb-4">
            <span className="prd-badge">Transit &amp; Travel Time Estimator</span>
            <h2 className="fw-bold" style={{ color: "#0a2540" }}>Commute Time &amp; Proximity Routing Matrix</h2>
          </div>
          <div className="d-flex justify-content-center gap-2 mb-3 flex-wrap">
            {[{ k: "all", l: "All Modes" }, { k: "car", l: "Car" }, { k: "metro", l: "E-Rickshaw / Auto / School Bus" }].map((m) => (
              <button key={m.k} type="button" className={`cost-pill ${commuteFilter === m.k ? "active" : ""}`} onClick={() => setCommuteFilter(m.k)}>
                {m.l}
              </button>
            ))}
          </div>
          <div className="table-responsive prd-card p-0 overflow-hidden">
            <table className="table table-hover mb-0 commute-table">
              <thead>
                <tr><th>Landmark / Hub</th><th>Category</th><th>Distance</th><th>Peak Commute</th><th>Transit Mode</th></tr>
              </thead>
              <tbody>
                {filteredCommute.map((r) => (
                  <tr key={r.hub}>
                    <td><strong>{r.hub}</strong></td><td>{r.cat}</td><td>{r.dist}</td><td><strong>{r.time}</strong></td><td>{r.mode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="construction-status" className="prd-section prd-section-soft">
        <div className="container">
          <div className="text-center mb-4">
            <span className="prd-badge">Possession Target: July – September 2029</span>
            <h2 className="fw-bold" style={{ color: "#0a2540" }}>Construction Progress &amp; Milestone Tracker</h2>
          </div>
          <div className="timeline-track">
            {[
              ["completed", "Completed • Q3 2024", "1. Site Land Clearance & Soil Testing", "Geotechnical survey & boundary readiness completed."],
              ["completed", "Completed • Q1 2025", "2. Piling & Foundation Work", "Deep piling foundation across residential towers completed."],
              ["ongoing", "Ongoing • 2026", "3. Basement & Podium Slab Casting", "Multi-level basement & elevated podium slab work active."],
              ["scheduled", "Scheduled • 2027–2028", "4. Tower Superstructure G+20", "RCC superstructure rise across all 7 towers."],
              ["scheduled", "Scheduled • 2028–2029", "5. Finishing & Clubhouse", "Facade, interiors, pondside landscape & club commissioning."],
              ["scheduled", "Target • Jul–Sep 2029", "6. Handover & Possession", "OC receipt and key handover to homeowners."],
            ].map(([cls, st, t, d]) => (
              <div key={t} className={`milestone-card ${cls}`}>
                <span className="milestone-status">{st}</span>
                <h4 className="h6 fw-bold" style={{ color: "#0a2540" }}>{t}</h4>
                <p className="small text-muted mb-0">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {zoomItem && (
        <div className="gb-modal-backdrop" onClick={() => setZoomItem(null)}>
          <div className="gb-modal-dialog p-3" style={{ maxWidth: 920 }} onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h4 className="h6 fw-bold mb-0">{zoomItem.title}</h4>
              <button type="button" className="btn-close" onClick={() => setZoomItem(null)} />
            </div>
            <img src={zoomItem.src} alt={zoomItem.title} className="img-fluid w-100 rounded" />
          </div>
        </div>
      )}
    </>
  );
}
