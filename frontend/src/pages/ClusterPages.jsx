import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import PageShell from '../components/PageShell';
import { SITE_BASE_URL } from '../data/seoRoutes';
import { buildClusterArticleJsonLd } from '../data/structuredData';
import clustersIndex from '../data/clustersIndex.json';

const AGENCY_DISCLAIMER =
  'Disclaimer: This website is operated by an independent marketing agency and authorized channel advisor for informational and lead facilitation purposes. It is not the official developer website of Godrej Properties Limited. Official project registration: WBRERA/P/KOL/2024/002211 (available at rera.wb.gov.in).';

const CLUSTER_LABELS = {
  cluster_1_core_project_intelligence: 'Core Project Intelligence',
  cluster_2_micromarket_and_location: 'Micromarket & Location',
  cluster_3_buyer_problem_and_upgrade: 'Buyer Problem & Upgrade',
  cluster_4_competitor_comparisons: 'Competitor Comparisons',
  cluster_5_legal_and_financial: 'Legal & Financial',
  cluster_6_nri_investment: 'NRI Investment',
};

function getInitialClusterArticle(slug) {
  if (typeof globalThis !== 'undefined' && Array.isArray(globalThis.__PRERENDER_CLUSTERS__)) {
    return globalThis.__PRERENDER_CLUSTERS__.find((a) => a.slug === slug) || null;
  }
  if (typeof document !== 'undefined') {
    const el = document.getElementById('__CLUSTER_POST_DATA__');
    if (el && el.textContent) {
      try {
        const parsed = JSON.parse(el.textContent);
        if (parsed && parsed.slug === slug) return parsed;
      } catch {
        // Ignore parse error
      }
    }
  }
  return clustersIndex.find((a) => a.slug === slug) || null;
}

export function ClusterHubPage() {
  const clusterKeys = Object.keys(CLUSTER_LABELS);

  return (
    <PageShell>
      {() => (
        <>
          <SeoHead routeKey="/godrej-blue" />
          <section className="py-4 bg-light border-bottom">
            <div className="container">
              <div className="alert alert-secondary small mb-3" role="note">
                {AGENCY_DISCLAIMER}
              </div>
              <h1 className="display-6 fw-bold mb-2" style={{ color: '#001f4d' }}>
                Godrej Blue Knowledge Clusters &amp; Buyer Guides
              </h1>
              <p className="text-secondary mb-0">
                50 structured buyer guides across 6 topic clusters • WBRERA/P/KOL/2024/002211
              </p>
            </div>
          </section>

          <section className="py-5">
            <div className="container">
              {clusterKeys.map((cKey) => {
                const items = clustersIndex.filter((a) => a.cluster === cKey);
                return (
                  <div key={cKey} className="mb-5">
                    <h2 className="h4 fw-bold mb-3" style={{ color: '#001f4d' }}>
                      {CLUSTER_LABELS[cKey]} ({items.length})
                    </h2>
                    <div className="row g-3">
                      {items.map((item) => (
                        <div className="col-md-6 col-lg-4" key={item.slug}>
                          <div className="card h-100 border-0 shadow-sm rounded-3 p-3">
                            <span className="badge bg-primary-subtle text-primary align-self-start mb-2">
                              {item.category}
                            </span>
                            <h3 className="h6 fw-bold mb-2" style={{ color: '#001f4d' }}>
                              {item.title}
                            </h3>
                            <p className="small text-secondary mb-3">{item.meta_description}</p>
                            <Link
                              to={`/godrej-blue/${item.slug}`}
                              className="btn btn-sm btn-outline-primary align-self-start mt-auto"
                            >
                              Read Guide →
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}

export function ClusterArticlePage() {
  const { slug } = useParams();
  const [article, setArticle] = useState(() => getInitialClusterArticle(slug));

  useEffect(() => {
    const initial = getInitialClusterArticle(slug);
    setArticle(initial);
    if (!initial || initial.contentHtml) return;

    let active = true;
    fetch('/assets/data/clusters.json')
      .then((r) => (r.ok ? r.json() : []))
      .then((all) => {
        if (!active || !Array.isArray(all)) return;
        const found = all.find((item) => item.slug === slug);
        if (found) setArticle(found);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [slug]);

  if (!article) {
    return (
      <PageShell>
        {() => (
          <>
            <SeoHead
              routeKey="/godrej-blue"
              customTitle="404 - Guide Not Found | Godrej Blue"
              customDescription="The requested Godrej Blue guide could not be found."
              customCanonical={`${SITE_BASE_URL}/godrej-blue/`}
              skipTruncate
            />
            <section className="py-5">
              <div className="container" style={{ maxWidth: '760px' }}>
                <h1 className="h2 fw-bold mb-3" style={{ color: '#001f4d' }}>
                  404 — Guide Not Found
                </h1>
                <p className="text-secondary mb-3">The requested cluster article was not found.</p>
                <Link to="/godrej-blue" className="btn btn-primary btn-sm">
                  ← Back to Godrej Blue Guides
                </Link>
              </div>
            </section>
          </>
        )}
      </PageShell>
    );
  }

  const canonical = article.canonical || `${SITE_BASE_URL}/godrej-blue/${article.slug}/`;
  const jsonLd = buildClusterArticleJsonLd(article, canonical);
  const siblings = clustersIndex.filter((a) => a.cluster === article.cluster);

  return (
    <PageShell>
      {(onOpenModal) => (
        <>
          <SeoHead
            routeKey="/godrej-blue"
            customTitle={article.title}
            customDescription={article.meta_description}
            customCanonical={canonical}
            customOgType="article"
            customJsonLd={jsonLd}
            skipTruncate
          />
          <section className="py-4 py-lg-5">
            <div className="container">
              <div className="alert alert-secondary small mb-4" role="note">
                {AGENCY_DISCLAIMER}
              </div>

              <nav aria-label="breadcrumb" className="mb-3 small">
                <Link to="/" className="text-decoration-none">Home</Link>
                {' / '}
                <Link to="/godrej-blue" className="text-decoration-none">Godrej Blue</Link>
                {' / '}
                <span className="text-secondary">{article.title}</span>
              </nav>

              <div className="row g-4">
                <div className="col-lg-8">
                  <article>
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                      <span className="badge bg-primary-subtle text-primary">{article.category}</span>
                      <small className="text-secondary">
                        Cluster: {CLUSTER_LABELS[article.cluster] || article.cluster}
                      </small>
                      <small className="text-secondary">• Published: {article.date}</small>
                    </div>
                    <h1 className="h2 fw-bold mb-4" style={{ color: '#001f4d' }}>
                      {article.title}
                    </h1>
                    <div
                      className="lh-lg text-dark prose-limit"
                      dangerouslySetInnerHTML={{
                        __html: article.contentHtml || `<p>${article.meta_description || ''}</p>`,
                      }}
                    />
                  </article>

                  <div className="alert alert-light border small mt-4" role="note">
                    {AGENCY_DISCLAIMER}
                  </div>
                </div>

                <aside className="col-lg-4">
                  <div className="card border-0 shadow-sm rounded-4 p-4 sticky-top" style={{ top: '84px' }}>
                    <h2 className="h5 fw-bold mb-3" style={{ color: '#001f4d' }}>
                      More in this Cluster
                    </h2>
                    <ul className="list-unstyled small d-flex flex-column gap-2 mb-4">
                      {siblings.map((sib) => (
                        <li key={sib.slug}>
                          {sib.slug === article.slug ? (
                            <strong className="text-dark">{sib.title}</strong>
                          ) : (
                            <Link to={`/godrej-blue/${sib.slug}`} className="text-decoration-none">
                              {sib.title}
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                    <div className="d-grid gap-2">
                      <Link to="/godrej-blue" className="btn btn-outline-dark btn-sm fw-semibold">
                        ← Back to Main Project Hub
                      </Link>
                      <button
                        type="button"
                        className="btn text-white btn-sm fw-semibold"
                        style={{ backgroundColor: '#7a1c38' }}
                        onClick={() => onOpenModal('enquiry')}
                      >
                        Enquire Now
                      </button>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}
