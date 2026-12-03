import React, { useMemo, useState } from "react";

const FLOOR_PLAN_CARDS = [
  {
    id: "book_3bhk",
    title: "3 BHK",
    area: "1500 TO 2100 sq.ft",
    parking: "Car Parking - 2 nos.",
    price: "₹ 2.6 Cr Onwards**",
    thumb: "/landing_page/assets/img/plans/thumb_3bhk.png",
    full: "/landing_page/assets/img/plans/pdf_plan_p29_Im0.png",
  },
  {
    id: "book_4bhk",
    title: "4 BHK",
    area: "2400 sq.ft",
    parking: "Car Parking - 2 nos.",
    price: "₹ 4 Cr Onwards**",
    thumb: "/landing_page/assets/img/plans/thumb_4bhk.png",
    full: "/landing_page/assets/img/plans/pdf_plan_p32_Im0.png",
  },
  {
    id: "book_4bhk_servant",
    title: "4 BHK + SERVANT",
    area: "2900 sq.ft",
    parking: "Car Parking - 2 nos.",
    price: "₹ 4.72 Cr Onwards**",
    thumb: "/landing_page/assets/img/plans/thumb_4bhk_servant.png",
    full: "/landing_page/assets/img/plans/pdf_plan_p33_Im0.png",
  },
];

const UNIT_CONFIGS = {
  "3bhk_std": { label: "3 BHK Standard", sbua: 1500, carpet: 1050, baseRate: 17334, club: 400000, reg: 50000, maint: 150000 },
  "3bhk_lux": { label: "3 BHK Luxury", sbua: 2050, carpet: 1420, baseRate: 13900, club: 450000, reg: 50000, maint: 185000 },
  "4bhk_lux": { label: "4 BHK Luxury", sbua: 2476, carpet: 1800, baseRate: 16155, club: 500000, reg: 60000, maint: 220000 },
  "4bhk_pres": { label: "4 BHK Presidential", sbua: 2859, carpet: 2210, baseRate: 16509, club: 600000, reg: 75000, maint: 260000 },
};

const TOWERS = [
  { id: "T1", name: "Tower 1", floors: "G+19", config: "3 BHK Standard & Luxury", facing: "pond", facingLabel: "Pond Facing", units: ["3bhk"], stage: "Piling & Foundation Completed", x: 65, y: 45, w: 68, h: 48 },
  { id: "T2", name: "Tower 2", floors: "G+20", config: "3 BHK & 4 BHK Luxury", facing: "pond", facingLabel: "Pond Facing", units: ["3bhk", "4bhk"], stage: "Podium Slab Casting Ongoing", x: 65, y: 120, w: 68, h: 48 },
  { id: "T3", name: "Tower 3", floors: "G+20", config: "4 BHK Luxury & Presidential", facing: "pond", facingLabel: "Pond Facing", units: ["4bhk"], stage: "Podium Slab Casting Ongoing", x: 505, y: 45, w: 68, h: 48 },
  { id: "T7", name: "Tower 7", floors: "G+20", config: "4 BHK Presidential", facing: "pond", facingLabel: "Pond Facing", units: ["4bhk"], stage: "Podium Readiness Stage", x: 505, y: 120, w: 68, h: 48 },
  { id: "T4", name: "Tower 4", floors: "G+19", config: "3 BHK Luxury", facing: "green", facingLabel: "Green Facing", units: ["3bhk"], stage: "Basement & Substructure Ongoing", x: 115, y: 255, w: 75, h: 48 },
  { id: "T5", name: "Tower 5", floors: "G+19", config: "3 BHK Standard & Luxury", facing: "green", facingLabel: "Green Facing", units: ["3bhk"], stage: "Basement & Substructure Ongoing", x: 282, y: 255, w: 75, h: 48 },
  { id: "T6", name: "Tower 6", floors: "G+20", config: "3 BHK & 4 BHK Luxury", facing: "green", facingLabel: "Green Facing", units: ["3bhk", "4bhk"], stage: "Excavation & Piling Completed", x: 450, y: 255, w: 75, h: 48 },
];

function formatINR(num) {
  if (num >= 10000000) return "₹" + (num / 10000000).toFixed(2) + " Cr";
  return "₹" + Math.round(num).toLocaleString("en-IN");
}

export default function FloorPlansAndPricing({ onOpenModal }) {
  const [previewImg, setPreviewImg] = useState(null);
  const [unitKey, setUnitKey] = useState("3bhk_std");
  const [floor, setFloor] = useState(5);
  const [plc, setPlc] = useState(0);
  const [parking, setParking] = useState(600000);

  const [selectedTowerId, setSelectedTowerId] = useState("T1");
  const [facingFilter, setFacingFilter] = useState("all");
  const [unitFilter, setUnitFilter] = useState("all");

  const calc = useMemo(() => {
    const cfg = UNIT_CONFIGS[unitKey];
    const floorRiseRate = floor > 3 ? (floor - 3) * 50 : 0;
    const plcRate = Math.round(cfg.baseRate * plc);
    const baseCost = cfg.sbua * cfg.baseRate;
    const floorRise = cfg.sbua * floorRiseRate;
    const plcAmt = cfg.sbua * plcRate;
    const capital = baseCost + floorRise + plcAmt + cfg.club + parking;
    const gst = capital * 0.05;
    const stampDuty = capital * 0.06;
    const total = capital + gst + stampDuty + cfg.reg + cfg.maint;
    const loan = total * 0.8;
    const r = 8.6 / 12 / 100;
    const n = 240;
    const emi = (loan * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    return { cfg, baseCost, floorRise, plcAmt, clubParking: cfg.club + parking, gst, stampReg: stampDuty + cfg.reg, maint: cfg.maint, total, emi };
  }, [unitKey, floor, plc, parking]);

  const activeTower = TOWERS.find((t) => t.id === selectedTowerId) || TOWERS[0];

  return (
    <>
      <section id="floorplans" className="floorplans-section bg-white">
        <div className="container">
          <div className="mb-4">
            <h2 className="floorplans-title">Designed with Precision – Explore BLUE’s Floor Plans</h2>
            <p className="floorplans-desc">
              At BLUE by Godrej Properties, every home is meticulously designed to offer the perfect balance of style, functionality, and comfort.
            </p>
          </div>
          <div className="row align-items-center">
            <div className="col-lg-6 mb-4 mb-lg-0 text-center">
              <div className="master-plan-wrapper" style={{ cursor: "pointer" }} onClick={() => setPreviewImg({ src: "/landing_page/assets/img/plans/master_layout_plan.png", title: "Master Layout Plan" })}>
                <img src="/landing_page/assets/img/plans/master_layout_plan.png" className="img-fluid master-plan-img" alt="Godrej Blue Master Layout Plan" />
                <div className="master-plan-overlay">View Master Plan Fullscreen</div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="floorplan-cards-stack">
                {FLOOR_PLAN_CARDS.map((card) => (
                  <div key={card.id} className="plan-card">
                    <div className="plan-card__header">{card.title}</div>
                    <div className="plan-card__body">
                      <div className="plan-card__thumb">
                        <a href="#floorplans" onClick={(e) => { e.preventDefault(); setPreviewImg({ src: card.full, title: `${card.title} Floor Plan` }); }}>
                          <img src={card.thumb} alt={`${card.title} Floor Plan`} />
                        </a>
                      </div>
                      <div className="plan-card__details">
                        <div className="plan-area">{card.area}</div>
                        <div className="plan-parking">{card.parking}</div>
                        <div className="plan-price">{card.price}</div>
                        <div className="plan-actions">
                          <button type="button" className="btn-plan-view" onClick={() => setPreviewImg({ src: card.full, title: `${card.title} Floor Plan` })}>
                            VIEW PLAN
                          </button>
                          <button type="button" className="btn-plan-book" onClick={() => onOpenModal("enquire")}>
                            BOOK NOW
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="cost-estimator" className="prd-section prd-section-soft">
        <div className="container">
          <div className="text-center mb-4">
            <span className="prd-badge">Interactive Pricing Engine</span>
            <h2 className="fw-bold" style={{ color: "#0a2540" }}>Dynamic All-Inclusive Cost Sheet &amp; EMI Simulator</h2>
          </div>
          <div className="row g-4 align-items-stretch">
            <div className="col-lg-6">
              <div className="prd-card h-100">
                <div className="mb-4">
                  <label className="fw-bold d-block mb-2">1. Select Unit Typology</label>
                  <div className="cost-pill-group">
                    {Object.entries(UNIT_CONFIGS).map(([k, v]) => (
                      <button key={k} type="button" className={`cost-pill ${unitKey === k ? "active" : ""}`} onClick={() => setUnitKey(k)}>
                        {v.label} ({v.sbua.toLocaleString("en-IN")} sq.ft.)
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mb-4">
                  <div className="d-flex justify-content-between mb-2">
                    <label className="fw-bold">2. Floor Level (Rise: ₹50/sq.ft. above 3rd)</label>
                    <span className="badge" style={{ background: "#076291" }}>{floor === 0 ? "Ground" : `Floor ${floor}`}</span>
                  </div>
                  <input type="range" id="prdFloorSlider" className="form-range" min="0" max="20" value={floor} onChange={(e) => setFloor(Number(e.target.value))} />
                </div>
                <div className="mb-4">
                  <label className="fw-bold d-block mb-2">3. Preferential Location Charge (PLC)</label>
                  <div className="cost-pill-group">
                    {[{ v: 0, l: "Standard (0%)" }, { v: 0.04, l: "Club / Podium (+4%)" }, { v: 0.08, l: "Lake-Facing (+8%)" }].map((opt) => (
                      <button key={opt.v} type="button" className={`cost-pill ${plc === opt.v ? "active" : ""}`} onClick={() => setPlc(opt.v)}>
                        {opt.l}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="fw-bold d-block mb-2">4. Covered Car Parking</label>
                  <div className="cost-pill-group">
                    <button type="button" className={`cost-pill ${parking === 600000 ? "active" : ""}`} onClick={() => setParking(600000)}>Single Covered Basement</button>
                    <button type="button" className={`cost-pill ${parking === 1100000 ? "active" : ""}`} onClick={() => setParking(1100000)}>Tandem / Double Covered</button>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="cost-summary-box d-flex flex-column justify-content-between">
                <div>
                  <div style={{ fontSize: 12, textTransform: "uppercase", color: "#c5a059", fontWeight: 700 }}>Live Indicative Outlay</div>
                  <h3 className="h5 text-white fw-bold mb-3">{calc.cfg.label} ({calc.cfg.sbua.toLocaleString("en-IN")} sq.ft. SBUA)</h3>
                  <div className="cost-row"><span>Estimated Carpet Area</span><strong>~{calc.cfg.carpet.toLocaleString("en-IN")} sq.ft.</strong></div>
                  <div className="cost-row"><span>Base Agreement Value</span><strong>{formatINR(calc.baseCost)}</strong></div>
                  <div className="cost-row"><span>Floor Rise Charges</span><strong>{formatINR(calc.floorRise)}</strong></div>
                  <div className="cost-row"><span>Preferential Location (PLC)</span><strong>{formatINR(calc.plcAmt)}</strong></div>
                  <div className="cost-row"><span>Club Membership &amp; Parking</span><strong>{formatINR(calc.clubParking)}</strong></div>
                  <div className="cost-row"><span>GST (5%)</span><strong>{formatINR(calc.gst)}</strong></div>
                  <div className="cost-row"><span>Stamp Duty (6%) + Registration</span><strong>{formatINR(calc.stampReg)}</strong></div>
                  <div className="cost-row"><span>Advance Maintenance Reserve</span><strong>{formatINR(calc.maint)}</strong></div>
                  <div className="cost-row total"><span>Final All-Inclusive Outlay*</span><strong>{formatINR(calc.total)}</strong></div>
                  <div className="mt-2 small" style={{ color: "#bae6fd" }}>
                    <strong>Est. Bank EMI:</strong> {formatINR(calc.emi)} / month (80% LTV @ 8.6%, 20 yrs)
                  </div>
                </div>
                <button type="button" className="btn fw-bold mt-3 w-100" style={{ background: "#c5a059", color: "#0a2540", padding: 12 }} onClick={() => onOpenModal("brochure")}>
                  Download Official Unit Cost Breakup (PDF)
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="masterplan-svg" className="prd-section prd-section-dark">
        <div className="container">
          <div className="text-center mb-4">
            <span className="prd-badge">7.44-Acre Interactive Vector Layout</span>
            <h2 className="fw-bold text-white">Interactive Master Plan &amp; Tower Selector</h2>
          </div>
          <div className="d-flex flex-wrap justify-content-center gap-2 mb-4">
            {["all", "pond", "green"].map((f) => (
              <button key={f} type="button" className={`cost-pill ${facingFilter === f ? "active" : ""}`} onClick={() => setFacingFilter(f)}>
                {f === "all" ? "All Facings" : f === "pond" ? "Pond Facing" : "Green Facing"}
              </button>
            ))}
            {["all", "3bhk", "4bhk"].map((u) => (
              <button key={u} type="button" className={`cost-pill ${unitFilter === u ? "active" : ""}`} onClick={() => setUnitFilter(u)}>
                {u === "all" ? "All Units" : u.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="row g-4 align-items-center">
            <div className="col-lg-7">
              <div className="svg-masterplan-box">
                <svg viewBox="0 0 640 360" width="100%" height="auto" role="img" aria-label="Godrej Blue 7.44 Acre Master Plan">
                  <rect x="10" y="10" width="620" height="340" rx="14" fill="#0d2f1e" stroke="#3b6e52" strokeWidth="2" />
                  <ellipse cx="320" cy="145" rx="125" ry="62" fill="#0ea5e9" fillOpacity="0.45" stroke="#38bdf8" strokeWidth="2" />
                  <text x="320" y="142" textAnchor="middle" fill="#e0f2fe" fontSize="13" fontWeight="700">0.8-ACRE NATURAL POND</text>
                  <rect x="255" y="25" width="130" height="42" rx="6" fill="#076291" stroke="#c5a059" strokeWidth="1.5" />
                  <text x="320" y="50" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">18,000+ SQ.FT. CLUBHOUSE</text>
                  {TOWERS.map((t) => {
                    const matchF = facingFilter === "all" || t.facing === facingFilter;
                    const matchU = unitFilter === "all" || t.units.includes(unitFilter);
                    return (
                      <g
                        key={t.id}
                        className={`tower-node ${selectedTowerId === t.id ? "active" : ""} ${!(matchF && matchU) ? "dimmed" : ""}`}
                        onClick={() => setSelectedTowerId(t.id)}
                      >
                        <rect x={t.x} y={t.y} width={t.w} height={t.h} rx="6" fill="#1e3a5f" stroke="#94a3b8" strokeWidth="1.5" />
                        <text x={t.x + t.w / 2} y={t.y + 29} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">{t.id}</text>
                      </g>
                    );
                  })}
                  <text x="320" y="336" textAnchor="middle" fill="#86efac" fontSize="11" fontWeight="600">B.L. SAHA ROAD FRONTAGE • 70%+ OPEN GREEN LANDSCAPE</text>
                </svg>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="tower-info-panel">
                <span style={{ fontSize: 12, color: "#c5a059", fontWeight: 700, textTransform: "uppercase" }}>Selected Tower Specification</span>
                <h3 className="h3 text-white fw-bold my-2">{activeTower.name}</h3>
                <div className="cost-row"><span>Elevation / Floors</span><strong>{activeTower.floors}</strong></div>
                <div className="cost-row"><span>Configurations</span><strong>{activeTower.config}</strong></div>
                <div className="cost-row"><span>Primary Facing</span><strong>{activeTower.facingLabel}</strong></div>
                <div className="cost-row" style={{ borderBottom: "none" }}><span>Construction Stage</span><strong>{activeTower.stage}</strong></div>
                <button type="button" className="btn fw-bold w-100 mt-3" style={{ background: "#c5a059", color: "#0a2540", padding: 12 }} onClick={() => onOpenModal("enquire")}>
                  Request Unit Availability in {activeTower.name}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {previewImg && (
        <div className="gb-modal-backdrop" onClick={() => setPreviewImg(null)}>
          <div className="gb-modal-dialog p-3" style={{ maxWidth: 900 }} onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h4 className="h6 fw-bold mb-0">{previewImg.title}</h4>
              <button type="button" className="btn-close" onClick={() => setPreviewImg(null)} />
            </div>
            <img src={previewImg.src} alt={previewImg.title} className="img-fluid w-100 rounded" />
          </div>
        </div>
      )}
    </>
  );
}
