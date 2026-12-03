import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

const CATEGORIES = [
  "All",
  "Overview",
  "Pricing & Cost",
  "Floor Plans",
  "Location & Connectivity",
  "Legal & RERA",
  "Investment",
  "Lifestyle & Amenities",
];

const FAQS = [
  [
    "1. Where is the Godrej Blue Kolkata location and how is its connectivity?",
    "Godrej Blue is located at 82/1, BL Saha Road, New Alipore, South Kolkata - 700053, with swift access to Tollygunge Metro Station, Majherhat Railway Station, MR Bangur Hospital, and South City Mall.",
  ],
  [
    "2. What is the Godrej Blue Kolkata RERA registration number?",
    "The project is registered with West Bengal RERA under Registration No. WBRERA/P/KOL/2024/002211 (https://rera.wb.gov.in).",
  ],
  [
    "3. What is the Godrej Blue Kolkata possession date?",
    "Expected possession and handover is scheduled between July and September 2029.",
  ],
  [
    "4. How do I download the official Godrej Blue brochure?",
    "Click any 'Download Brochure' button, fill in your name, email, and mobile number, and the 38-page official PDF brochure will download automatically on the confirmation page.",
  ],
];

export default function BlogsAndFaq({ onOpenModal }) {
  const [blogs, setBlogs] = useState([]);
  const [cat, setCat] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [activeBlog, setActiveBlog] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const perPage = 9;

  useEffect(() => {
    fetch("/assets/data/blogs.json")
      .then((r) => r.json())
      .then((data) => setBlogs(Array.isArray(data) ? data : []))
      .catch(() => setBlogs([]));
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return blogs.filter((b) => {
      if (cat !== "All" && b.category !== cat) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.summary.toLowerCase().includes(q) ||
        b.keywords.toLowerCase().includes(q)
      );
    });
  }, [blogs, cat, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const slice = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <>
      <section id="faq" className="faq-section py-5">
        <div className="container">
          <div className="text-center mb-4">
            <span className="prd-badge">Frequently Asked Questions</span>
            <h2 className="fw-bold" style={{ color: "#0a2540" }}>Key Buyer Questions</h2>
          </div>
          <div className="faq-accordion">
            {FAQS.map(([q, a], idx) => (
              <div key={q} className={`faq-item ${openFaq === idx ? "active" : ""}`}>
                <button type="button" className="faq-question" onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}>
                  {q}
                  <span>+</span>
                </button>
                <div className="faq-answer">
                  <p>{a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="blogs" className="blogs-section">
        <div className="container">
          <div className="text-center mb-4">
            <span className="prd-badge">Knowledge &amp; Buyer Guides</span>
            <h2 className="fw-bold" style={{ color: "#0a2540" }}>Godrej Blue Kolkata Blogs &amp; Insights</h2>
            <p className="text-muted mx-auto" style={{ maxWidth: 740 }}>
              Explore all <strong>{blogs.length}</strong> curated guides covering pricing, floor plans, connectivity, RERA verification, and investment insights.
            </p>
          </div>

          <div className="blogs-controls">
            <div className="blogs-cat-pills">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`blog-cat-pill ${cat === c ? "active" : ""}`}
                  onClick={() => { setCat(c); setPage(1); }}
                >
                  {c}
                </button>
              ))}
            </div>
            <input
              type="text"
              className="blogs-search-input"
              placeholder="Search articles by topic or keyword..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>

          <div className="small text-muted mb-3">
            {filtered.length === 0
              ? "No matching articles found."
              : `Showing ${(safePage - 1) * perPage + 1}–${(safePage - 1) * perPage + slice.length} of ${filtered.length} articles`}
          </div>

          <div className="row g-4">
            {slice.map((b) => (
              <div key={b.id} className="col-lg-4 col-md-6">
                <article className="blog-card">
                  <div>
                    <div className="blog-card-meta">
                      <span className="blog-card-cat">{b.category}</span>
                      <span>{b.readTime}</span>
                    </div>
                    <h3 className="blog-card-title">{b.title}</h3>
                    <p className="blog-card-summary">{b.summary}</p>
                  </div>
                  <button type="button" className="blog-read-btn" onClick={() => setActiveBlog(b)}>
                    Read Full Article &rarr;
                  </button>
                </article>
              </div>
            ))}
          </div>

          <div className="blogs-pagination">
            <button type="button" className="blog-page-btn" disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>Prev</button>
            <span className="px-2 small fw-bold">Page {safePage} of {totalPages}</span>
            <button type="button" className="blog-page-btn" disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)}>Next</button>
          </div>
        </div>
      </section>

      <footer id="footer" style={{ background: "#0a2540", color: "#fff", padding: "50px 0 30px" }}>
        <div className="container">
          <div className="row g-4 align-items-center mb-4">
            <div className="col-md-4">
              <img src="/assets/img/godrej_properties_logo.svg" alt="Godrej Properties" style={{ filter: "invert(1)", maxHeight: 48 }} />
            </div>
            <div className="col-md-8 small" style={{ color: "rgba(255,255,255,0.85)" }}>
              <div><strong>CORPORATE OFFICE:</strong> Unit No. 5C, 5th Floor, Godrej One, Pirojshanagar, Vikhroli East, Mumbai - 400 079.</div>
              <div className="mt-1"><strong>SITE ADDRESS:</strong> Godrej Blue, 82/1, BL Saha Road, New Alipore, Kolkata - 700053</div>
            </div>
          </div>
          <div className="p-3 rounded mb-3" style={{ background: "rgba(255,255,255,0.06)", fontSize: 12.5, color: "rgba(255,255,255,0.82)" }}>
            <strong>DISCLAIMER:</strong> This website is for information purposes only and should not be treated as the official website of the developer. Project details, images, pricing, availability and specifications are indicative and may change without prior notice. Please verify the latest information, terms and availability before making any booking decision.
          </div>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 small" style={{ color: "rgba(255,255,255,0.7)" }}>
            <span>Copyright &copy; 2026 All Rights Reserved</span>
            <Link to="/admin" style={{ color: "#c5a059", textDecoration: "none", fontWeight: 600 }}>Admin Portal</Link>
          </div>
        </div>
      </footer>

      {activeBlog && (
        <div className="gb-modal-backdrop" onClick={() => setActiveBlog(null)}>
          <div className="gb-modal-dialog" style={{ maxWidth: 760 }} onClick={(e) => e.stopPropagation()}>
            <div className="p-4 d-flex justify-content-between align-items-start" style={{ background: "#0a2540", color: "#fff" }}>
              <div>
                <span style={{ fontSize: 11, color: "#c5a059", fontWeight: 700, textTransform: "uppercase" }}>{activeBlog.category}</span>
                <h2 className="h5 text-white fw-bold mb-0 mt-1">{activeBlog.title}</h2>
              </div>
              <button type="button" className="btn-close btn-close-white" onClick={() => setActiveBlog(null)} />
            </div>
            <div className="p-4">
              <div className="small text-muted pb-2 mb-3 border-bottom">
                {activeBlog.author} &bull; {activeBlog.readTime} &bull; Article #{activeBlog.id}
              </div>
              <div className="blog-article-body" dangerouslySetInnerHTML={{ __html: activeBlog.contentHtml }} />
              <div className="mt-3 pt-3 border-top small text-muted">
                <strong>Topics:</strong> {activeBlog.keywords}
              </div>
            </div>
            <div className="p-3 bg-light border-top d-flex justify-content-between">
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setActiveBlog(null)}>Close</button>
              <button type="button" className="btn btn-sm text-white fw-bold" style={{ background: "#076291" }} onClick={() => { setActiveBlog(null); onOpenModal("enquire"); }}>
                Enquire / Book Site Visit
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
