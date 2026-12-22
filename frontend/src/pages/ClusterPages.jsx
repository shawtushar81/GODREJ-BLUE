import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import PageShell from '../components/PageShell';
import ReadingProgressBar from '../components/ReadingProgressBar';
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
  const [selectedCluster, setSelectedCluster] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const clusterKeys = Object.keys(CLUSTER_LABELS);

  const filteredClusters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clustersIndex.filter((item) => {
      const clusterMatch = selectedCluster === 'All' || item.cluster === selectedCluster;
      const textMatch =
        !q ||
        (item.title && item.title.toLowerCase().includes(q)) ||
        (item.meta_description && item.meta_description.toLowerCase().includes(q)) ||
        (item.category && item.category.toLowerCase().includes(q));
      return clusterMatch && textMatch;
    });
  }, [selectedCluster, searchQuery]);

  return (
    <PageShell>
      {() => (
        <>
          <SeoHead routeKey="/godrej-blue" />
          <section className="py-5 page-hero-band border-bottom">
            <div className="container py-lg-2">
              <span
                className="badge rounded-pill px-3 py-2 mb-3 text-uppercase"
                style={{ backgroundColor: 'rgba(255,255,255,0.14)', letterSpacing: '1px' }}
              >
                Cornerstone Knowledge Pillars
              </span>
              <h1 className="display-6 fw-bold text-white mb-2">
                Godrej Blue Knowledge Clusters &amp; Buyer Guides
              </h1>
              <p className="mb-0" style={{ color: '#dbeafe' }}>
                {clustersIndex.length} in-depth buyer guides across {clusterKeys.length} topic clusters &bull; WBRERA/P/KOL/2024/002211
              </p>
            </div>
          </section>

          <section className="py-5" style={{ backgroundColor: '#f8fafc' }}>
            <div className="container">
              <div className="alert alert-secondary small mb-4 bg-white" role="note">
                {AGENCY_DISCLAIMER}
              </div>

              <div className="row g-3 align-items-center mb-4">
                <div className="col-lg-8 d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCluster('All')}
                    className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                      selectedCluster === 'All' ? 'text-white' : 'btn-outline-secondary bg-white'
                    }`}
                    style={
                      selectedCluster === 'All'
                        ? { backgroundColor: '#002e6e', borderColor: '#002e6e' }
                        : {}
                    }
                  >
                    All Pillars ({clustersIndex.length})
                  </button>
                  {clusterKeys.map((cKey) => (
                    <button
                      key={cKey}
                      type="button"
                      onClick={() => setSelectedCluster(cKey)}
                      className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                        selectedCluster === cKey ? 'text-white' : 'btn-outline-secondary bg-white'
                      }`}
                      style={
                        selectedCluster === cKey
                          ? { backgroundColor: '#002e6e', borderColor: '#002e6e' }
                          : {}
                      }
                    >
                      {CLUSTER_LABELS[cKey]}
                    </button>
                  ))}
                </div>
                <div className="col-lg-4">
                  <input
                    type="search"
                    className="form-control form-control-sm rounded-pill px-3 bg-white"
                    placeholder="Search pillar guides..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Search pillar guides"
                  />
                </div>
              </div>

              <div className="row g-4">
                {filteredClusters.map((item) => {
                  const readMins = item.wordCount ? Math.max(1, Math.round(item.wordCount / 200)) : 5;
                  return (
                    <div className="col-md-6 col-lg-4" key={item.slug}>
                      <div className="card card-interactive h-100 border-0 shadow-sm rounded-4 p-4 bg-white">
                        <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                          <span className="badge bg-primary-subtle text-primary">{item.category}</span>
                          <small className="text-muted">{readMins} min read</small>
                        </div>
                        <div className="small fw-semibold mb-1" style={{ color: '#7a1c38' }}>
                          {CLUSTER_LABELS[item.cluster] || item.cluster}
                        </div>
                        <h2 className="h5 fw-bold mb-2" style={{ color: '#001f4d' }}>
                          <Link to={`/godrej-blue/${item.slug}`} className="text-decoration-none text-reset">
                            {item.title}
                          </Link>
                        </h2>
                        <p className="small text-secondary mb-3 flex-grow-1">{item.meta_description}</p>
                        <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                          <small className="text-muted">{item.date}</small>
                          <Link
                            to={`/godrej-blue/${item.slug}`}
                            className="btn btn-sm btn-outline-primary fw-semibold"
                          >
                            Read Pillar Guide →
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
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
              customCanonical={`${SITE_BASE_URL}/godrej-blue`}
              noIndex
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

  const canonical = article.canonical || `${SITE_BASE_URL}/godrej-blue/${article.slug}`;
  const jsonLd = buildClusterArticleJsonLd(article, canonical);
  const readMins = article.wordCount ? Math.max(1, Math.round(article.wordCount / 200)) : 5;

  return (
    <PageShell>
      {(onOpenModal) => (
        <>
          <ReadingProgressBar />
          <SeoHead
            routeKey="/godrej-blue"
            customTitle={article.title}
            customDescription={article.meta_description}
            customCanonical={canonical}
            customOgType="article"
            customJsonLd={jsonLd}
            noIndex={Boolean(article.isThinStub)}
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

              <div className="row g-4 g-lg-5">
                <div className="col-lg-8">
                  <article>
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                      <span className="badge bg-primary-subtle text-primary">{article.category}</span>
                      <small className="text-secondary">
                        {CLUSTER_LABELS[article.cluster] || article.cluster}
                      </small>
                      <small className="text-secondary">&bull; {readMins} min read</small>
                      <small className="text-secondary">&bull; Updated: {article.date}</small>
                    </div>
                    <h1 className="h2 fw-bold mb-4" style={{ color: '#001f4d' }}>
                      {article.title}
                    </h1>
                    <div
                      className="lh-lg text-dark article-prose prose-limit"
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
                    <span className="text-uppercase fw-bold small" style={{ color: '#7a1c38', letterSpacing: '1px' }}>
                      All Cornerstone Pillars
                    </span>
                    <h2 className="h5 fw-bold mt-1 mb-3" style={{ color: '#001f4d' }}>
                      Godrej Blue Buyer Guides
                    </h2>
                    <ul className="list-unstyled small d-flex flex-column gap-2 mb-4">
                      {clustersIndex.map((sib) => (
                        <li key={sib.slug}>
                          {sib.slug === article.slug ? (
                            <strong className="text-dark">● {sib.title}</strong>
                          ) : (
                            <Link to={`/godrej-blue/${sib.slug}`} className="text-decoration-none">
                              → {sib.title}
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                    <div className="d-grid gap-2">
                      <button
                        type="button"
                        className="btn text-white btn-sm fw-semibold py-2"
                        style={{ backgroundColor: '#7a1c38' }}
                        onClick={() => onOpenModal('enquiry')}
                      >
                        Request Cost Sheet &amp; Site Visit
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm fw-semibold py-2"
                        onClick={() => onOpenModal('brochure')}
                      >
                        Download Official Brochure
                      </button>
                      <Link to="/godrej-blue" className="btn btn-outline-dark btn-sm fw-semibold">
                        ← Back to Knowledge Hub
                      </Link>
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
