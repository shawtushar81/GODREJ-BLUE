import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import blogsIndex from '../data/blogsIndex.json';

const PAGE_SIZE = 9;

export default function BlogsSection() {
  const blogs = blogsIndex;
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [activeBlog, setActiveBlog] = useState(null);
  const [fullCache, setFullCache] = useState(null);

  async function handleQuickRead(blogMeta) {
    setActiveBlog(blogMeta);
    if (fullCache) {
      const found = fullCache.find((b) => b.slug === blogMeta.slug);
      if (found) setActiveBlog(found);
      return;
    }
    try {
      const res = await fetch('/assets/data/blogs.json');
      if (res.ok) {
        const all = await res.json();
        setFullCache(all);
        const found = all.find((b) => b.slug === blogMeta.slug);
        if (found) setActiveBlog(found);
      }
    } catch {
      // Summary fallback remains visible
    }
  }

  const categories = useMemo(() => {
    const cats = Array.from(new Set(blogs.map((b) => b.category).filter(Boolean)));
    return ['All', ...cats];
  }, [blogs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((b) => {
      const catMatch = category === 'All' || b.category === category;
      const textMatch =
        !q ||
        (b.title && b.title.toLowerCase().includes(q)) ||
        (b.summary && b.summary.toLowerCase().includes(q));
      return catMatch && textMatch;
    });
  }, [blogs, category, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleBlogs = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <section id="blogs" className="py-5" style={{ backgroundColor: '#f1f5f9' }}>
      <div className="container py-lg-3">
        <div className="text-center mb-4">
          <span className="text-uppercase fw-bold small" style={{ color: '#7a1c38', letterSpacing: '1.5px' }}>
            Insights &amp; Buyer Guides ({blogs.length} Articles)
          </span>
          <h2 className="fw-bold mt-2" style={{ color: '#001f4d' }}>
            Godrej Blue Knowledge Hub
          </h2>
          <div className="d-flex justify-content-center flex-wrap gap-2 mt-3">
            <Link to="/blog" className="btn btn-sm btn-outline-primary fw-semibold">
              View All {blogs.length} Blog Posts →
            </Link>
            <Link to="/godrej-blue" className="btn btn-sm btn-outline-dark fw-semibold">
              Explore 50 Topic Guides →
            </Link>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="row g-3 align-items-center mb-4">
          <div className="col-lg-8 d-flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                  category === cat ? 'text-white' : 'btn-outline-secondary bg-white'
                }`}
                style={category === cat ? { backgroundColor: '#002e6e', borderColor: '#002e6e' } : {}}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="col-lg-4">
            <input
              type="search"
              className="form-control"
              placeholder="Search articles..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        {visibleBlogs.length === 0 ? (
          <div className="text-center py-5 text-muted">
            {blogs.length === 0
              ? 'Scheduled articles will appear automatically on their publish dates.'
              : 'No matching articles found.'}
          </div>
        ) : (
          <div className="row g-4">
            {visibleBlogs.map((blog) => (
              <div className="col-md-6 col-lg-4" key={blog.id || blog.slug}>
                <div className="card card-interactive h-100 border-0 shadow-sm rounded-4 p-4 bg-white d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="badge bg-primary-subtle text-primary">{blog.category}</span>
                      <small className="text-muted">{blog.readTime || '2 min read'}</small>
                    </div>
                    <h3 className="h5 fw-bold mb-2" style={{ color: '#001f4d' }}>
                      {blog.title}
                    </h3>
                    <p className="text-secondary small mb-3">{blog.summary}</p>
                  </div>
                  <div className="d-flex gap-2 align-items-center">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary fw-semibold"
                      onClick={() => handleQuickRead(blog)}
                    >
                      Quick Read
                    </button>
                    <Link
                      to={`/blog/${blog.slug}`}
                      className="btn btn-sm btn-link text-decoration-none fw-semibold"
                    >
                      Full Page →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="d-flex justify-content-center align-items-center gap-3 mt-4">
            <button
              type="button"
              className="btn btn-sm btn-outline-dark"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <span className="small fw-semibold text-dark">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-outline-dark"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        )}

        {/* Solid-white Article Reader Modal */}
        {activeBlog && (
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            style={{ backgroundColor: 'rgba(10, 20, 40, 0.78)', zIndex: 1065 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveBlog(null);
            }}
          >
            <div className="modal-dialog modal-lg modal-dialog-scrollable modal-dialog-centered">
              <div className="modal-content bg-white border-0 shadow-lg rounded-4">
                <div className="modal-header border-bottom bg-white px-4 py-3">
                  <div>
                    <span className="badge bg-primary-subtle text-primary mb-1">{activeBlog.category}</span>
                    <h5 className="modal-title fw-bold text-dark mb-0">{activeBlog.title}</h5>
                  </div>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => setActiveBlog(null)}
                  />
                </div>
                <div className="modal-body p-4 bg-white text-dark">
                  <div
                    className="lh-lg"
                    style={{ color: '#1e293b' }}
                    dangerouslySetInnerHTML={{ __html: activeBlog.contentHtml || `<p>${activeBlog.summary}</p>` }}
                  />
                </div>
                <div className="modal-footer bg-light border-top px-4 py-2">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setActiveBlog(null)}
                  >
                    Close Article
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
