import React from 'react';
import { Link } from 'react-router-dom';
import clustersIndex from '../data/clustersIndex.json';

export default function GuidesSection() {
  const guides = clustersIndex.slice(0, 6);

  return (
    <section id="guides" className="py-5 bg-white border-top">
      <div className="container py-lg-3">
        <div className="text-center mb-4">
          <span className="chapter-eyebrow">In-Depth Reference</span>
          <h2 className="font-editorial display-6 fw-bold mt-2" style={{ color: '#061838' }}>
            Godrej Blue Buyer Guides
          </h2>
          <p className="text-secondary small mx-auto mb-0" style={{ maxWidth: '640px' }}>
            Comprehensive pillar guides on floor plans, B.L. Saha Road location, WBRERA verification, competitor comparisons, and NRI buying.
          </p>
        </div>

        <div className="row g-4">
          {guides.map((guide) => {
            const readTime = guide.wordCount
              ? `${Math.max(1, Math.round(guide.wordCount / 200))} min read`
              : '5 min read';
            return (
              <div className="col-md-6 col-lg-4" key={guide.slug}>
                <div className="card card-interactive h-100 border-0 shadow-sm rounded-4 p-4 bg-light d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="badge bg-primary-subtle text-primary">{guide.category}</span>
                      <small className="text-muted">{readTime}</small>
                    </div>
                    <h3 className="h5 fw-bold mb-2" style={{ color: '#001f4d' }}>
                      <Link to={`/godrej-blue/${guide.slug}`} className="text-decoration-none text-reset">
                        {guide.title}
                      </Link>
                    </h3>
                    <p className="text-secondary small mb-3">{guide.meta_description}</p>
                  </div>
                  <Link to={`/godrej-blue/${guide.slug}`} className="btn btn-sm btn-outline-primary align-self-start fw-semibold">
                    Read Guide →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-4">
          <Link
            to="/godrej-blue"
            className="btn btn-primary fw-semibold px-4"
            style={{ backgroundColor: '#002e6e', borderColor: '#002e6e' }}
          >
            Explore All Buyer Guides ({clustersIndex.length}) →
          </Link>
        </div>
      </div>
    </section>
  );
}
