import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiUrl } from '../config/api';
import blogsIndex from '../data/blogsIndex.json';

export default function BlogsSection() {
  const [blogs, setBlogs] = useState(blogsIndex);

  useEffect(() => {
    let active = true;
    fetch(apiUrl('/api/blogs'))
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data || !Array.isArray(data.blogs) || data.blogs.length === 0) return;
        const bySlug = new Map();
        for (const b of [...data.blogs, ...blogsIndex]) {
          if (b && b.slug && !bySlug.has(b.slug)) bySlug.set(b.slug, b);
        }
        setBlogs(Array.from(bySlug.values()));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const featured = blogs.slice(0, 3);

  return (
    <section id="blogs" className="py-5" style={{ backgroundColor: '#f1f5f9' }}>
      <div className="container py-lg-3">
        <div className="text-center mb-4">
          <span className="chapter-eyebrow">Market Updates &amp; Editorial</span>
          <h2 className="font-editorial display-6 fw-bold mt-2" style={{ color: '#061838' }}>
            Latest from the Godrej Blue Blog
          </h2>
          <p className="text-secondary small mx-auto mb-0" style={{ maxWidth: '640px' }}>
            Timely articles on project pricing, construction milestones, payment schedules, and New Alipore real estate insights.
          </p>
        </div>

        <div className="row g-4">
          {featured.map((blog) => (
            <div className="col-md-6 col-lg-4" key={blog.slug || blog.id}>
              <div className="card card-interactive h-100 border-0 shadow-sm rounded-4 p-4 bg-white d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="badge bg-primary-subtle text-primary">{blog.category}</span>
                    <small className="text-muted">{blog.readTime || '4 min read'}</small>
                  </div>
                  <h3 className="h5 fw-bold mb-2" style={{ color: '#001f4d' }}>
                    <Link to={`/blog/${blog.slug}`} className="text-decoration-none text-reset">
                      {blog.title}
                    </Link>
                  </h3>
                  <p className="text-secondary small mb-3">{blog.summary || blog.meta_description}</p>
                </div>
                <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                  <small className="text-muted">{blog.publish_date || blog.date}</small>
                  <Link to={`/blog/${blog.slug}`} className="btn btn-sm btn-outline-primary fw-semibold">
                    Read Article →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-4">
          <Link to="/blog" className="btn btn-outline-dark fw-semibold px-4">
            Browse All Blog Articles ({blogs.length}) →
          </Link>
        </div>
      </div>
    </section>
  );
}
