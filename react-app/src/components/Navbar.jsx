import React, { useState } from "react";

const NAV_LINKS = [
  { label: "Home", href: "#top" },
  { label: "Overview", href: "#overview" },
  { label: "Amenities", href: "#highlights" },
  { label: "Floor Plans", href: "#floorplans" },
  { label: "Cost Sheet", href: "#cost-estimator" },
  { label: "Gallery", href: "#gallery" },
  { label: "Location", href: "#location" },
  { label: "Blogs", href: "#blogs" },
  { label: "FAQ", href: "#faq" },
];

export default function Navbar({ onOpenModal }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <header className="gb-navbar">
        <div className="container d-flex align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              className="btn btn-link p-1 d-xl-none text-dark"
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#582430" strokeWidth="2.2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <a href="#top" className="d-inline-block">
              <img src="/landing_page/assets/images/logo_v1.png" alt="Godrej Blue New Alipore Kolkata Logo" style={{ height: 42 }} />
            </a>
          </div>

          <nav className="d-none d-xl-flex align-items-center">
            {NAV_LINKS.map((item) => (
              <a key={item.href} href={item.href} className="gb-nav-link">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-sm fw-bold text-white"
              style={{ background: "#076291", padding: "9px 20px", borderRadius: 6 }}
              onClick={() => onOpenModal("enquire")}
            >
              ENQUIRE NOW
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <>
          <div className="gb-drawer-overlay" onClick={() => setDrawerOpen(false)} />
          <aside className="gb-drawer">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <strong style={{ color: "#c5a059", letterSpacing: 1 }}>GODREJ BLUE</strong>
              <button
                type="button"
                className="btn btn-link text-white p-0"
                aria-label="Close menu"
                onClick={() => setDrawerOpen(false)}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            {NAV_LINKS.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setDrawerOpen(false)}>
                {item.label}
              </a>
            ))}
            <button
              type="button"
              className="btn mt-3 fw-bold"
              style={{ background: "#c5a059", color: "#0a2540" }}
              onClick={() => {
                setDrawerOpen(false);
                onOpenModal("brochure");
              }}
            >
              Download Brochure
            </button>
          </aside>
        </>
      )}
    </>
  );
}
