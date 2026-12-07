import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import PageShell from '../components/PageShell';
import { SITE_BASE_URL } from '../data/seoRoutes';
import { buildBlogPostJsonLd } from '../data/structuredData';
import projectData from '../data/project.json';
import blogsIndex from '../data/blogsIndex.json';

function getInitialPost(slug) {
  if (typeof globalThis !== 'undefined' && Array.isArray(globalThis.__PRERENDER_BLOGS__)) {
    return globalThis.__PRERENDER_BLOGS__.find((item) => item.slug === slug) || null;
  }
  if (typeof document !== 'undefined') {
    const el = document.getElementById('__BLOG_POST_DATA__');
    if (el && el.textContent) {
      try {
        const parsed = JSON.parse(el.textContent);
        if (parsed && parsed.slug === slug) return parsed;
      } catch {
        // Ignore parse error
      }
    }
  }
  return blogsIndex.find((item) => item.slug === slug) || null;
}

export function BlogListPage() {
  return (
    <PageShell>
      {() => (
        <>
          <SeoHead routeKey="/blog" />
          <section className="py-5 bg-light border-bottom">
            <div className="container">
              <h1 className="display-6 fw-bold mb-2" style={{ color: '#001f4d' }}>
                {projectData.project.name} Blog &amp; Buyer Guides
              </h1>
              <p className="text-secondary mb-0">
                {projectData.project.location} | {projectData.project.rera.registration_number}
              </p>
            </div>
          </section>
          <section className="py-5">
            <div className="container">
              {blogsIndex.length === 0 ? (
                <div className="alert alert-info">
                  No blog posts are published yet. Scheduled posts publish automatically on their scheduled dates.
                </div>
              ) : (
                <div className="row g-4">
                  {blogsIndex.map((b) => (
                    <div className="col-md-6 col-lg-4" key={b.slug || b.id}>
                      <div className="card h-100 border-0 shadow-sm rounded-4 p-4">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="badge bg-primary-subtle text-primary">{b.category}</span>
                          <small className="text-secondary">{b.publish_date || b.date}</small>
                        </div>
                        <h2 className="h5 fw-bold mb-2" style={{ color: '#001f4d' }}>
                          {b.title}
                        </h2>
                        <p className="small text-secondary mb-3">{b.meta_description || b.summary}</p>
                        <Link
                          to={`/blog/${b.slug}`}
                          className="btn btn-sm btn-outline-primary align-self-start mt-auto"
                        >
                          Read Article →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(() => getInitialPost(slug));

  useEffect(() => {
    const initial = getInitialPost(slug);
    setPost(initial);
    if (!initial || initial.contentHtml) return;

    let active = true;
    fetch('/assets/data/blogs.json')
      .then((r) => (r.ok ? r.json() : []))
      .then((all) => {
        if (!active || !Array.isArray(all)) return;
        const found = all.find((item) => item.slug === slug);
        if (found) setPost(found);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [slug]);

  if (!post) {
    return (
      <PageShell>
        {() => (
          <>
            <SeoHead
              routeKey="/blog"
              customTitle="404 - Article Not Found | Godrej Blue"
              customDescription="The requested article could not be found."
              customCanonical={`${SITE_BASE_URL}/blog`}
              skipTruncate
            />
            <section className="py-5">
              <div className="container" style={{ maxWidth: '760px' }}>
                <h1 className="h2 fw-bold mb-3" style={{ color: '#001f4d' }}>
                  404 — Article Not Found
                </h1>
                <p className="text-secondary mb-3">
                  This article does not exist or has not reached its scheduled publish date yet.
                </p>
                <p className="small text-secondary mb-4">
                  Project WB RERA: {projectData.project.rera.registration_number}
                </p>
                <Link to="/blog" className="btn btn-primary btn-sm">
                  ← View Published Articles
                </Link>
              </div>
            </section>
          </>
        )}
      </PageShell>
    );
  }

  const canonical = `${SITE_BASE_URL}/blog/${post.slug}`;
  const jsonLd = buildBlogPostJsonLd(post, canonical);

  return (
    <PageShell>
      {() => (
        <>
          <SeoHead
            routeKey="/blog"
            customTitle={post.meta_title || post.title}
            customDescription={post.meta_description || post.summary}
            customCanonical={canonical}
            customOgType="article"
            customJsonLd={jsonLd}
            skipTruncate
          />
          <section className="py-5">
            <div className="container" style={{ maxWidth: '860px' }}>
              <nav aria-label="breadcrumb" className="mb-3 small">
                <Link to="/" className="text-decoration-none">Home</Link>
                {' / '}
                <Link to="/blog" className="text-decoration-none">Blog</Link>
                {' / '}
                <span className="text-secondary">{post.title}</span>
              </nav>

              <article>
                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                  <span className="badge bg-primary-subtle text-primary">{post.category}</span>
                  <small className="text-secondary">Published: {post.publish_date || post.date}</small>
                  <small className="text-secondary">• {post.readTime}</small>
                </div>
                <h1 className="h2 fw-bold mb-4" style={{ color: '#001f4d' }}>
                  {post.title}
                </h1>
                <div
                  className="lh-lg text-dark blog-article-body prose-limit"
                  dangerouslySetInnerHTML={{
                    __html: post.contentHtml || `<p>${post.summary || ''}</p>`,
                  }}
                />
              </article>
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}
