import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { apiUrl } from '../config/api';

const CATEGORIES = [
  'Project Overview',
  'Pricing & Payment',
  'Floor Plans',
  'Location & Connectivity',
  'Legal & RERA',
  'NRI & Investment',
];

function slugify(val) {
  return String(val || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 96);
}

function getTodayISTClient() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

const SEO_TEMPLATE = `**Godrej Blue** at 82/1 B.L. Saha Road, New Alipore, Kolkata (WBRERA Registration: **WBRERA/P/KOL/2024/002211**) offers 3 & 4 BHK residences across 7 towers surrounding a 0.8-acre central pond.

## Quick Summary Table

| Parameter | Verified Details |
| :--- | :--- |
| **Location** | 82/1 B.L. Saha Road, New Alipore, Kolkata 700053 |
| **Configurations** | 3 BHK (901–1,193 sq. ft. carpet) & 4 BHK (1,526–1,729 sq. ft. carpet) |
| **WBRERA ID** | WBRERA/P/KOL/2024/002211 (rera.wb.gov.in) |
| **Possession** | September 2029 (per WBRERA filing) |

## Detailed Buyer Analysis

Write your in-depth analysis here. Use clear subheadings, factual numbers from the brochure, and practical Kolkata micro-market context so Google ranks this article for high-intent buyer searches.

### Key Takeaways for Homebuyers

- Verify unit-specific RERA carpet area vs. SBUA before booking.
- Compare the 16-milestone construction-linked payment plan with your home loan sanction schedule.
- Factor in West Bengal stamp duty (~7% above ₹1 Cr + 1% registration) and 5% GST.

## Frequently Asked Questions

**What is the WBRERA registration number of Godrej Blue?**
Godrej Blue is registered under WBRERA/P/KOL/2024/002211 and can be verified on the official West Bengal RERA portal at rera.wb.gov.in.

**Where is Godrej Blue located in Kolkata?**
Godrej Blue is located at 82/1 B.L. Saha Road, New Alipore, Ward 116, Kolkata 700053, with quick access to Rabindra Sarobar and Mahanayak Uttam Kumar (Tollygunge) Metro stations.
`;

export default function BlogSchedulerPanel({ token, onAuthExpired }) {
  const [blogs, setBlogs] = useState([]);
  const [todayIST, setTodayIST] = useState(getTodayISTClient);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [publishingId, setPublishingId] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [previewPost, setPreviewPost] = useState(null);
  const editorRef = useRef(null);

  const [editingId, setEditingId] = useState(null);
  const [slugTouched, setSlugTouched] = useState(false);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [primaryKeyword, setPrimaryKeyword] = useState('');
  const [secondaryKeywords, setSecondaryKeywords] = useState('');
  const [category, setCategory] = useState('Project Overview');
  const [tag, setTag] = useState('Buyer Guide');
  const [publishDate, setPublishDate] = useState(getTodayISTClient);
  const [status, setStatus] = useState('scheduled');
  const [contentMarkdown, setContentMarkdown] = useState('');

  const fetchBlogs = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch(apiUrl('/api/admin/blogs'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        if (onAuthExpired) onAuthExpired();
        setLoadError('Session expired. Please sign in again.');
        return;
      }
      const data = await res.json();
      if (res.ok && data.success) {
        setBlogs(data.blogs || []);
        if (data.todayIST) setTodayIST(data.todayIST);
      } else {
        setLoadError(data.message || `Failed to load scheduled posts (HTTP ${res.status}).`);
      }
    } catch {
      setLoadError('Unable to reach the server to load scheduled posts.');
    } finally {
      setLoading(false);
    }
  }, [token, onAuthExpired]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  function resetForm() {
    setEditingId(null);
    setSlugTouched(false);
    setTitle('');
    setSlug('');
    setMetaTitle('');
    setMetaDescription('');
    setPrimaryKeyword('');
    setSecondaryKeywords('');
    setCategory('Project Overview');
    setTag('Buyer Guide');
    setPublishDate(todayIST || getTodayISTClient());
    setStatus('scheduled');
    setContentMarkdown('');
  }

  function handleTitleChange(val) {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
    if (!metaTitle) {
      setMetaTitle(val.slice(0, 60));
    }
  }

  function handleEdit(post) {
    setEditingId(post._id);
    setSlugTouched(true);
    setTitle(post.title || '');
    setSlug(post.slug || '');
    setMetaTitle(post.meta_title || '');
    setMetaDescription(post.meta_description || '');
    setPrimaryKeyword(post.primary_keyword || '');
    setSecondaryKeywords(
      Array.isArray(post.secondary_keywords) ? post.secondary_keywords.join(', ') : ''
    );
    setCategory(post.category || 'Project Overview');
    setTag(post.tag || '');
    setPublishDate(post.publish_date || todayIST);
    setStatus(post.status === 'draft' ? 'draft' : 'scheduled');
    setContentMarkdown(post.contentMarkdown || '');
    setMessage({ type: '', text: '' });
    if (editorRef.current) {
      editorRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function handleDelete(post) {
    if (!window.confirm(`Delete "${post.title}"?`)) return;
    setMessage({ type: '', text: '' });
    try {
      const res = await fetch(apiUrl(`/api/admin/blogs/${encodeURIComponent(post._id)}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        if (onAuthExpired) onAuthExpired();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        if (editingId === post._id) resetForm();
        setMessage({ type: 'success', text: `Deleted "${post.title}".` });
        fetchBlogs();
      } else {
        setMessage({ type: 'danger', text: data.message || `Failed to delete post (HTTP ${res.status}).` });
      }
    } catch {
      setMessage({ type: 'danger', text: 'Network error while deleting post.' });
    }
  }

  async function handlePublishNow(post) {
    setMessage({ type: '', text: '' });
    setPublishingId(post._id);
    try {
      const res = await fetch(apiUrl(`/api/admin/blogs/${encodeURIComponent(post._id)}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: 'scheduled',
          publish_date: todayIST || getTodayISTClient(),
        }),
      });
      if (res.status === 401) {
        if (onAuthExpired) onAuthExpired();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setMessage({
          type: 'success',
          text: `"${post.title}" is now published live at /blog/${post.slug}.`,
        });
        fetchBlogs();
      } else {
        setMessage({
          type: 'danger',
          text: data.message || `Failed to publish post (HTTP ${res.status}).`,
        });
      }
    } catch {
      setMessage({ type: 'danger', text: 'Unable to reach server to publish post.' });
    } finally {
      setPublishingId(null);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setSaving(true);
    try {
      const payload = {
        title,
        slug,
        meta_title: metaTitle || title,
        meta_description: metaDescription,
        primary_keyword: primaryKeyword,
        secondary_keywords: secondaryKeywords,
        category,
        tag,
        publish_date: publishDate,
        status,
        contentMarkdown,
      };
      const endpoint = editingId
        ? `/api/admin/blogs/${encodeURIComponent(editingId)}`
        : '/api/admin/blogs';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(apiUrl(endpoint), {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        if (onAuthExpired) onAuthExpired();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setMessage({ type: 'danger', text: data.message || `Failed to save blog post (HTTP ${res.status}).` });
        return;
      }
      const isLiveNow = status !== 'draft' && publishDate <= todayIST;
      setMessage({
        type: 'success',
        text: editingId
          ? 'Article updated successfully.'
          : isLiveNow
          ? `Published immediately at /blog/${data.blog.slug} and added to /sitemap.xml.`
          : `Scheduled for ${publishDate} (IST). It will stay hidden & uncrawled until that date.`,
      });
      resetForm();
      fetchBlogs();
    } catch {
      setMessage({ type: 'danger', text: 'Network error while saving article.' });
    } finally {
      setSaving(false);
    }
  }

  const seoChecks = useMemo(() => {
    const words = contentMarkdown.trim() ? contentMarkdown.trim().split(/\s+/).length : 0;
    const mtLen = (metaTitle || title).trim().length;
    const mdLen = metaDescription.trim().length;
    const kw = primaryKeyword.trim().toLowerCase();
    const hasH2 = /^##\s+/m.test(contentMarkdown);
    const hasFaq = /##\s+Frequently Asked Questions/i.test(contentMarkdown);
    const hasRera = /WBRERA\/P\/KOL\/2024\/002211/i.test(contentMarkdown);
    const hasKwInTitle = kw ? title.toLowerCase().includes(kw) : false;
    const hasKwInBody = kw ? contentMarkdown.toLowerCase().includes(kw) : false;

    return {
      words,
      mtLen,
      mdLen,
      items: [
        { label: `Word count ≥ 300 (${words} words)`, ok: words >= 300 },
        { label: `Meta title 35–60 chars (${mtLen})`, ok: mtLen >= 35 && mtLen <= 60 },
        { label: `Meta description 110–155 chars (${mdLen})`, ok: mdLen >= 110 && mdLen <= 155 },
        { label: 'Primary keyword in Title & Body', ok: Boolean(kw && hasKwInTitle && hasKwInBody) },
        { label: 'Structured ## H2 subheadings', ok: hasH2 },
        { label: 'FAQ section (generates FAQPage JSON-LD)', ok: hasFaq },
        { label: 'WBRERA/P/KOL/2024/002211 cited', ok: hasRera },
      ],
    };
  }, [title, metaTitle, metaDescription, primaryKeyword, contentMarkdown]);

  return (
    <div className="d-flex flex-column gap-4">
      {message.text && (
        <div className={`alert alert-${message.type} py-2 small mb-0 d-flex justify-content-between align-items-center`}>
          <span>{message.text}</span>
          <button type="button" className="btn-close btn-sm" aria-label="Close" onClick={() => setMessage({ type: '', text: '' })} />
        </div>
      )}

      <div className="card border-0 shadow-sm rounded-3 bg-white overflow-hidden">
        <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
          <h6 className="fw-bold mb-0" style={{ color: '#001f4d' }}>
            Scheduled &amp; Published Admin Blog Posts ({blogs.length})
          </h6>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={fetchBlogs}>
            Refresh
          </button>
        </div>
        {loadError && (
          <div className="alert alert-danger m-3 mb-0 py-2 small d-flex justify-content-between align-items-center">
            <span>{loadError}</span>
            <button type="button" className="btn btn-sm btn-outline-danger py-0" onClick={fetchBlogs}>
              Retry
            </button>
          </div>
        )}
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>Status</th>
                <th>Publish Date (IST)</th>
                <th>Title &amp; Slug</th>
                <th>Category</th>
                <th>Words</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="text-center py-4 text-muted">Loading...</td></tr>
              ) : blogs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    No admin-created blog posts yet. Use the form below to write and schedule your first SEO article.
                  </td>
                </tr>
              ) : (
                blogs.map((b) => (
                  <tr key={b._id}>
                    <td>
                      {b.liveState === 'published' ? (
                        <span className="badge bg-success">Published</span>
                      ) : b.liveState === 'scheduled' ? (
                        <span className="badge bg-warning text-dark">Scheduled</span>
                      ) : (
                        <span className="badge bg-secondary">Draft</span>
                      )}
                    </td>
                    <td className="text-nowrap">{b.publish_date}</td>
                    <td>
                      <div className="fw-semibold text-dark">{b.title}</div>
                      <small className="text-muted">/blog/{b.slug}</small>
                    </td>
                    <td>{b.category}</td>
                    <td>{b.wordCount || 0}</td>
                    <td>
                      <div className="d-flex flex-wrap gap-1">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-dark py-0 px-2"
                          onClick={() => setPreviewPost(b)}
                        >
                          Preview
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary py-0 px-2"
                          onClick={() => handleEdit(b)}
                        >
                          Edit
                        </button>
                        {b.liveState === 'published' ? (
                          <a
                            href={`/blog/${b.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-sm btn-outline-success py-0 px-2"
                          >
                            View Live
                          </a>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success py-0 px-2"
                            disabled={publishingId === b._id}
                            onClick={() => handlePublishNow(b)}
                          >
                            {publishingId === b._id ? 'Publishing...' : 'Publish Now'}
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger py-0 px-2"
                          onClick={() => handleDelete(b)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="row g-4" ref={editorRef}>
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm rounded-3 p-4 bg-white">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <div>
                <h5 className="fw-bold mb-0" style={{ color: '#001f4d' }}>
                  {editingId ? 'Edit Scheduled Blog Article' : 'Write & Schedule Google-SEO Blog Article'}
                </h5>
                <small className="text-muted">
                  Today (IST): <strong>{todayIST}</strong> &bull; Automatically generates SSR HTML, Canonical, BlogPosting + FAQPage JSON-LD, and updates /sitemap.xml
                </small>
              </div>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary fw-semibold"
                  onClick={() => setContentMarkdown((prev) => (prev ? prev : SEO_TEMPLATE))}
                >
                  Insert Google SEO Template
                </button>
                {editingId && (
                  <button type="button" className="btn btn-sm btn-outline-secondary" onClick={resetForm}>
                    Cancel Edit
                  </button>
                )}
              </div>
            </div>

            {message.text && (
              <div className={`alert alert-${message.type} py-2 small`}>{message.text}</div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label small fw-semibold">Article Headline (H1) *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., Godrej Blue 3 BHK vs 4 BHK: Layout & Cost Comparison"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">URL Slug *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="godrej-blue-3-bhk-vs-4-bhk"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(slugify(e.target.value));
                    }}
                    required
                  />
                  <small className="text-muted">/blog/{slug || 'your-slug'}</small>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">
                    SEO Meta Title ({(metaTitle || title).trim().length}/60)
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    maxLength={70}
                    placeholder="50–60 chars for Google SERP title"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Primary Target Keyword</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., godrej blue 3 bhk price kolkata"
                    value={primaryKeyword}
                    onChange={(e) => setPrimaryKeyword(e.target.value)}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-semibold">
                    SEO Meta Description ({metaDescription.trim().length}/155) *
                  </label>
                  <textarea
                    className="form-control"
                    rows={2}
                    maxLength={165}
                    placeholder="120–155 characters summarizing the article for Google search snippets..."
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Category</label>
                  <select
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Publish Date (IST) *</label>
                  <input
                    type="date"
                    className="form-control"
                    value={publishDate}
                    onChange={(e) => setPublishDate(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Publishing Mode</label>
                  <select
                    className="form-select"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="scheduled">Auto-Publish on IST Date</option>
                    <option value="draft">Save as Draft (Hidden)</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Tag</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Buyer Guide"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Secondary Keywords (comma-separated)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="godrej blue new alipore, bl saha road flats"
                    value={secondaryKeywords}
                    onChange={(e) => setSecondaryKeywords(e.target.value)}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-semibold">
                    Article Content (Markdown — H2s, Tables, Bullet Lists &amp; FAQ) *
                  </label>
                  <textarea
                    className="form-control font-monospace small"
                    rows={14}
                    placeholder="Write in Markdown (use ## for sections, | for tables, and ## Frequently Asked Questions for FAQPage schema)..."
                    value={contentMarkdown}
                    onChange={(e) => setContentMarkdown(e.target.value)}
                    required
                  />
                </div>

                <div className="col-12 d-flex gap-2">
                  <button
                    type="submit"
                    className="btn text-white fw-semibold px-4"
                    style={{ backgroundColor: '#002e6e' }}
                    disabled={saving}
                  >
                    {saving
                      ? 'Saving...'
                      : editingId
                      ? 'Update Article'
                      : status === 'draft'
                      ? 'Save Draft'
                      : publishDate <= todayIST
                      ? 'Publish Now (Live & Crawlable)'
                      : `Schedule for ${publishDate}`}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-3 p-4 bg-white sticky-top" style={{ top: '20px' }}>
            <h6 className="fw-bold mb-3" style={{ color: '#001f4d' }}>
              Google SEO &amp; Crawl Readiness
            </h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-3">
              {seoChecks.items.map((chk) => (
                <li key={chk.label} className="d-flex align-items-center gap-2">
                  <span className={`badge ${chk.ok ? 'bg-success' : 'bg-secondary'}`}>
                    {chk.ok ? '✓' : '•'}
                  </span>
                  <span className={chk.ok ? 'text-dark fw-medium' : 'text-muted'}>{chk.label}</span>
                </li>
              ))}
            </ul>
            <div className="p-3 rounded-3 bg-light border small text-secondary">
              <strong>How Scheduling Works:</strong>
              <ul className="ps-3 mb-0 mt-1">
                <li>Posts dated <strong>{todayIST}</strong> or earlier go live immediately with full SSR HTML, <code>BlogPosting</code> + <code>FAQPage</code> JSON-LD, and appear in <code>/sitemap.xml</code>.</li>
                <li>Future-dated posts stay hidden (HTTP 404 + excluded from sitemap) until 00:00 IST on their scheduled date.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {previewPost && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(6, 24, 56, 0.72)', zIndex: 1080 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewPost(null);
          }}
        >
          <div
            className="bg-white rounded-4 shadow-lg d-flex flex-column overflow-hidden"
            style={{ maxWidth: '860px', width: '100%', maxHeight: '90vh' }}
          >
            <div className="p-3 px-4 border-bottom d-flex justify-content-between align-items-center bg-light">
              <div>
                <span className="badge bg-primary-subtle text-primary me-2">{previewPost.category}</span>
                <span className="badge bg-warning text-dark">
                  {previewPost.liveState === 'published'
                    ? 'Published'
                    : previewPost.liveState === 'scheduled'
                    ? `Scheduled (${previewPost.publish_date})`
                    : 'Draft'}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-dark fw-semibold"
                onClick={() => setPreviewPost(null)}
              >
                Close ✕
              </button>
            </div>

            <div className="p-4 overflow-auto">
              <div className="p-3 rounded-3 border bg-light mb-4">
                <div className="small text-muted mb-1">Google Search Snippet Preview</div>
                <div className="small text-success">https://godrejblue.co/blog/{previewPost.slug}</div>
                <div className="fw-semibold text-primary fs-6">
                  {previewPost.meta_title || previewPost.title}
                </div>
                <div className="small text-secondary">{previewPost.meta_description}</div>
              </div>

              <h2 className="h3 fw-bold mb-2" style={{ color: '#001f4d' }}>
                {previewPost.title}
              </h2>
              <div className="small text-muted mb-4">
                Publish Date (IST): {previewPost.publish_date} &bull; {previewPost.wordCount || 0} words &bull;{' '}
                {previewPost.readTime || '1 min read'}
              </div>

              <div
                className="article-prose lh-lg text-dark"
                dangerouslySetInnerHTML={{
                  __html: previewPost.contentHtml || `<p>${previewPost.summary || ''}</p>`,
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
