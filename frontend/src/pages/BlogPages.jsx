import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import PageShell from '../components/PageShell';
import { SITE_BASE_URL } from '../data/seoRoutes';
import projectData from '../data/project.json';

export function BlogListPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/assets/data/blogs.json')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d)) setBlogs(d);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageShell>
      {() => (
        <>
          <SeoHead routeKey="/blog" />
          <section className="py-5 bg-light border-bottom">
            <div className="container">
              <h1 className="display-6 fw-bold mb-2" style={{ color: '#001f4d' }}>
                {projectData.project.name} Knowledge Hub &amp; Articles
              </h1>
              <p className="text-secondary mb-0">
                {projectData.project.location} | {projectData.project.rera.registration_number}
              </p>
            </div>
          </section>
          <section className="py-5">
            <div className="container">
              {loading ? (
                <p className="text-muted">Loading articles...</p>
              ) : (
                <div className="row g-4">
                  {blogs.slice(0, 24).map((b) => (
                    <div className="col-md-6 col-lg-4" key={b.slug || b.id}>
                      <div className="card h-100 border-0 shadow-sm rounded-4 p-4">
                        <span className="badge bg-primary-subtle text-primary align-self-start mb-2">
                          {b.category}
                        </span>
                        <h2 className="h5 fw-bold mb-2" style={{ color: '#001f4d' }}>
                          {b.title}
                        </h2>
                        <p className="small text-secondary mb-3">{b.summary}</p>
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
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/assets/data/blogs.json')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d)) {
          const found = d.find((item) => item.slug === slug);
          setPost(found || null);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <PageShell>
      {() => (
        <>
          <SeoHead
            routeKey="/blog"
            customTitle={post ? `${post.title} | Godrej Blue` : 'Article | Godrej Blue New Alipore'}
            customDescription={post?.summary}
            customCanonical={`${SITE_BASE_URL}/blog/${slug}`}
          />
          <section className="py-5">
            <div className="container" style={{ maxWidth: '860px' }}>
              <Link to="/blog" className="btn btn-sm btn-outline-secondary mb-3">
                ← Back to Blog
              </Link>
              {loading ? (
                <>
                  <h1 className="h2 fw-bold" style={{ color: '#001f4d' }}>Loading Article...</h1>
                </>
              ) : !post ? (
                <>
                  <h1 className="h2 fw-bold" style={{ color: '#001f4d' }}>Article Not Found</h1>
                  <p className="text-secondary">
                    Explore {projectData.project.name} at {projectData.project.location} ({projectData.project.rera.registration_number}).
                  </p>
                </>
              ) : (
                <article>
                  <span className="badge bg-primary-subtle text-primary mb-2">{post.category}</span>
                  <h1 className="h2 fw-bold mb-3" style={{ color: '#001f4d' }}>
                    {post.title}
                  </h1>
                  <div
                    className="lh-lg text-dark"
                    dangerouslySetInnerHTML={{ __html: post.contentHtml || `<p>${post.summary}</p>` }}
                  />
                </article>
              )}
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}
