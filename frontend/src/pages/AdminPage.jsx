import React, { useState, useEffect, useCallback } from 'react';
import { apiUrl } from '../config/api';
import SeoHead from '../components/SeoHead';
import VisitorTracker from '../components/VisitorTracker';
import BlogSchedulerPanel from '../components/BlogSchedulerPanel';

const TOKEN_KEY = 'godrej_admin_token';

export default function AdminPage({ onNavigate }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [stats, setStats] = useState({ total: 0, brochures: 0, enquiries: 0, today: 0, sameIpLeads: 0, dbStatus: 'Checking...' });
  const [leads, setLeads] = useState([]);
  const [filterType, setFilterType] = useState('all'); // all | brochure | enquiry | sameip
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [editStatus, setEditStatus] = useState('New');
  const [editNotes, setEditNotes] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [activeTab, setActiveTab] = useState('leads'); // leads | visitors

  const fetchDashboard = useCallback(async () => {
    if (!token) return;
    setLoadingLeads(true);
    const headers = { Authorization: `Bearer ${token}` };

    try {
      const [statsRes, leadsRes] = await Promise.all([
        fetch(apiUrl('/api/admin/stats'), { headers }),
        fetch(
          apiUrl(
            `/api/admin/leads?filter=${encodeURIComponent(filterType)}&status=${encodeURIComponent(
              statusFilter
            )}&search=${encodeURIComponent(searchQuery)}`
          ),
          { headers }
        ),
      ]);

      if (statsRes.status === 401 || leadsRes.status === 401) {
        sessionStorage.removeItem(TOKEN_KEY);
        setToken('');
        return;
      }

      if (statsRes.ok) {
        const sData = await statsRes.json();
        setStats(sData);
      }
      if (leadsRes.ok) {
        const lData = await leadsRes.json();
        setLeads(Array.isArray(lData.leads) ? lData.leads : []);
      }
    } catch {
      // Network error fallback
    } finally {
      setLoadingLeads(false);
    }
  }, [token, filterType, statusFilter, searchQuery]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch(apiUrl('/api/admin/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.token) {
        sessionStorage.setItem(TOKEN_KEY, data.token);
        setToken(data.token);
      } else {
        setLoginError(data.message || 'Invalid credentials');
      }
    } catch {
      setLoginError('Unable to reach authentication server.');
    } finally {
      setLoggingIn(false);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken('');
    setLeads([]);
  }

  function openLeadDetails(lead) {
    setSelectedLead(lead);
    setEditStatus(lead.status || 'New');
    setEditNotes(lead.notes || '');
  }

  async function handleSaveLeadUpdate() {
    if (!selectedLead) return;
    setSavingEdit(true);
    const id = selectedLead._id || selectedLead.Id;
    try {
      const res = await fetch(apiUrl(`/api/admin/leads/${encodeURIComponent(id)}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: editStatus, notes: editNotes }),
      });
      if (res.ok) {
        setSelectedLead(null);
        fetchDashboard();
      }
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDeleteLead(lead) {
    const id = lead._id || lead.Id;
    if (!window.confirm(`Delete lead ${lead.name || id}?`)) return;
    const res = await fetch(apiUrl(`/api/admin/leads/${encodeURIComponent(id)}`), {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      if (selectedLead && (selectedLead._id || selectedLead.Id) === id) {
        setSelectedLead(null);
      }
      fetchDashboard();
    }
  }

  function handleExportCsv() {
    const headers = [
      'ID', 'Name', 'Phone', 'Email', 'Action', 'Status', 'IP', 'Same IP Count',
      'Campaign', 'Source Article', 'Source Slug', 'Placement', 'Preferred Config',
      'Buying Timeline', 'Preferred Location', 'Consent Timestamp', 'Submitted At', 'Notes',
    ];
    const rows = leads.map((l) => [
      l.Id || l._id || '',
      l.name || '',
      l.phone || '',
      l.email || '',
      l.actionType || '',
      l.status || 'New',
      l.userIPAddress || l.ip || '',
      l.sameIpCount || 1,
      l.campaignName || '',
      l.sourceArticleTitle || '',
      l.sourceArticleSlug || '',
      l.formPlacement || '',
      l.preferredConfiguration || '',
      l.buyingTimeline || '',
      l.preferredLocation || '',
      l.consentTimestamp || '',
      l.submitted_at || l.createdAt || '',
      (l.notes || '').replace(/\r?\n/g, ' '),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `godrej-blue-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!token) {
    return (
      <div
        className="min-vh-100 d-flex align-items-center justify-content-center p-3"
        style={{ background: 'linear-gradient(135deg, #001538 0%, #0a3b7a 100%)' }}
      >
        <SeoHead noIndex routeKey="/admin" />
        <div className="card border-0 shadow-lg rounded-4 p-4 p-md-5 bg-white" style={{ maxWidth: '420px', width: '100%' }}>
          <div className="text-center mb-4">
            <h4 className="fw-bold mb-1" style={{ color: '#001f4d' }}>Godrej Blue Admin CRM</h4>
            <p className="text-muted small mb-0">Sign in to manage leads &amp; duplicate IP alerts</p>
          </div>
          {loginError && <div className="alert alert-danger py-2 small">{loginError}</div>}
          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Username</label>
              <input
                type="text"
                className="form-control"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="mb-4">
              <label className="form-label small fw-semibold">Password</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="btn w-100 text-white fw-semibold py-2"
              style={{ backgroundColor: '#002e6e' }}
              disabled={loggingIn}
            >
              {loggingIn ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <button
            type="button"
            className="btn btn-link btn-sm text-muted mt-3"
            onClick={() => (onNavigate ? onNavigate('/') : (window.location.href = '/'))}
          >
            ← Return to Website
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100" style={{ backgroundColor: '#f1f5f9' }}>
      <SeoHead noIndex routeKey="/admin" />
      <header className="text-white py-3 px-4 shadow-sm d-flex flex-wrap justify-content-between align-items-center gap-2" style={{ backgroundColor: '#001f4d' }}>
        <div>
          <h5 className="fw-bold mb-0">Godrej Blue — Lead CRM Dashboard</h5>
          <small style={{ color: '#bfdbfe' }}>Database: {stats.dbStatus || 'Connected'}</small>
        </div>
        <div className="d-flex gap-2">
          <button type="button" className="btn btn-sm btn-outline-light" onClick={() => (onNavigate ? onNavigate('/') : (window.location.href = '/'))}>
            View Site
          </button>
          <button type="button" className="btn btn-sm btn-success fw-semibold" onClick={handleExportCsv}>
            Export CSV
          </button>
          <button type="button" className="btn btn-sm btn-danger" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <div className="container-fluid p-4">
        <div className="d-flex gap-2 mb-4">
          <button
            type="button"
            className={`btn btn-sm fw-semibold px-3 ${activeTab === 'leads' ? 'btn-dark' : 'btn-outline-dark bg-white'}`}
            onClick={() => setActiveTab('leads')}
          >
            Leads CRM
          </button>
          <button
            type="button"
            className={`btn btn-sm fw-semibold px-3 ${activeTab === 'visitors' ? 'btn-dark' : 'btn-outline-dark bg-white'}`}
            onClick={() => setActiveTab('visitors')}
          >
            Visitor Tracker (60d)
          </button>
          <button
            type="button"
            className={`btn btn-sm fw-semibold px-3 ${activeTab === 'blogs' ? 'btn-dark' : 'btn-outline-dark bg-white'}`}
            onClick={() => setActiveTab('blogs')}
          >
            Blog &amp; SEO Scheduler
          </button>
        </div>

        {activeTab === 'visitors' ? (
          <VisitorTracker token={token} />
        ) : activeTab === 'blogs' ? (
          <BlogSchedulerPanel
            token={token}
            onAuthExpired={() => {
              sessionStorage.removeItem(TOKEN_KEY);
              setToken('');
            }}
          />
        ) : (
          <>
        {/* KPI Cards */}
        <div className="row g-3 mb-4">
          {[
            { label: 'Total Leads', value: stats.total, color: '#002e6e' },
            { label: 'Brochure Downloads', value: stats.brochures, color: '#0f766e' },
            { label: 'Direct Enquiries', value: stats.enquiries, color: '#4338ca' },
            { label: 'Today', value: stats.today, color: '#0369a1' },
            { label: 'Same-IP Red-Mark', value: stats.sameIpLeads, color: '#dc2626' },
          ].map((kpi) => (
            <div className="col-6 col-md-4 col-lg" key={kpi.label}>
              <div className="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
                <div className="small text-muted fw-semibold">{kpi.label}</div>
                <div className="fs-3 fw-bold" style={{ color: kpi.color }}>{kpi.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="card border-0 shadow-sm rounded-3 p-3 bg-white mb-4">
          <div className="row g-3 align-items-center">
            <div className="col-lg-5 d-flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'All Leads' },
                { key: 'brochure', label: 'Brochures' },
                { key: 'enquiry', label: 'Enquiries' },
                { key: 'sameip', label: '🚩 Same IP' },
              ].map((pill) => (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => setFilterType(pill.key)}
                  className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                    filterType === pill.key
                      ? pill.key === 'sameip'
                        ? 'btn-danger'
                        : 'btn-dark'
                      : 'btn-outline-secondary'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
            <div className="col-md-6 col-lg-3">
              <select
                className="form-select form-select-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Site Visit Scheduled">Site Visit Scheduled</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div className="col-md-6 col-lg-4">
              <input
                type="search"
                className="form-control form-control-sm"
                placeholder="Search name, phone, email, or IP..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Leads Table */}
        <div className="card border-0 shadow-sm rounded-3 bg-white overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Source / Preferences</th>
                  <th>IP Address</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th className="text-end">Manage</th>
                </tr>
              </thead>
              <tbody>
                {loadingLeads ? (
                  <tr>
                    <td colSpan="8" className="text-center py-4 text-muted">Loading leads...</td>
                  </tr>
                ) : leads.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-4 text-muted">No leads found.</td>
                  </tr>
                ) : (
                  leads.map((lead) => {
                    const isRed = Boolean(lead.redMark || lead.isDuplicateIp);
                    return (
                      <tr
                        key={lead._id || lead.Id}
                        style={isRed ? { backgroundColor: '#fef2f2' } : {}}
                      >
                        <td className="fw-semibold">
                          {isRed && (
                            <span className="badge bg-danger me-2" title="Duplicate IP detected">
                              # Red-Mark ({lead.sameIpCount || 2}x)
                            </span>
                          )}
                          {lead.name || '-'}
                        </td>
                        <td>{lead.phone || '-'}</td>
                        <td>{lead.email || '-'}</td>
                        <td>
                          <span className={`badge ${lead.actionType === 'brochure' ? 'bg-info text-dark' : 'bg-primary'}`}>
                            {lead.actionType || 'enquiry'}
                          </span>
                          {lead.sourceArticleTitle && (
                            <div className="mt-1 text-muted" style={{ fontSize: '0.75rem', maxWidth: '220px' }}>
                              <div className="fw-semibold text-dark text-truncate" title={lead.sourceArticleTitle}>
                                {lead.sourceArticleTitle}
                              </div>
                              <div>
                                {[lead.preferredConfiguration, lead.buyingTimeline, lead.formPlacement]
                                  .filter(Boolean)
                                  .join(' • ')}
                              </div>
                            </div>
                          )}
                        </td>
                        <td className={isRed ? 'text-danger fw-bold' : 'text-muted'}>
                          {lead.userIPAddress || lead.ip || 'N/A'}
                        </td>
                        <td>
                          <span className="badge bg-secondary-subtle text-dark">{lead.status || 'New'}</span>
                        </td>
                        <td className="text-muted">
                          {(lead.createdAt || lead.submittedAt || lead.submitted_at)
                            ? new Date(lead.createdAt || lead.submittedAt || lead.submitted_at).toLocaleString()
                            : '-'}
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary me-1"
                            onClick={() => openLeadDetails(lead)}
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDeleteLead(lead)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
          </>
        )}
      </div>

      {/* Lead Details Modal */}
      {selectedLead && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1060 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedLead(null);
          }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4 bg-white">
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold">Lead Details</h5>
                <button type="button" className="btn-close" onClick={() => setSelectedLead(null)} />
              </div>
              <div className="modal-body">
                {(selectedLead.redMark || selectedLead.isDuplicateIp) && (
                  <div className="alert alert-danger py-2 small fw-semibold">
                    🚩 Same-IP Red-Mark Alert: {selectedLead.sameIpCount || 2} submissions detected from IP{' '}
                    {selectedLead.userIPAddress || selectedLead.ip}.
                  </div>
                )}
                <div className="small mb-3">
                  <div><strong>Name:</strong> {selectedLead.name}</div>
                  <div><strong>Phone:</strong> {selectedLead.phone}</div>
                  <div><strong>Email:</strong> {selectedLead.email || '—'}</div>
                  <div><strong>IP:</strong> {selectedLead.userIPAddress || selectedLead.ip || 'N/A'}</div>
                  {selectedLead.campaignName && (
                    <div className="mt-2 pt-2 border-top">
                      <div><strong>Campaign:</strong> {selectedLead.campaignName}</div>
                      <div><strong>Source Article:</strong> {selectedLead.sourceArticleTitle || '—'}</div>
                      <div><strong>Slug / Placement:</strong> {selectedLead.sourceArticleSlug || '—'} ({selectedLead.formPlacement || '—'})</div>
                      <div><strong>Preferred Config:</strong> {selectedLead.preferredConfiguration || '—'}</div>
                      <div><strong>Buying Timeline:</strong> {selectedLead.buyingTimeline || '—'}</div>
                      <div><strong>Preferred Location:</strong> {selectedLead.preferredLocation || '—'}</div>
                      <div>
                        <strong>Consent Timestamp:</strong>{' '}
                        {selectedLead.consentTimestamp
                          ? new Date(selectedLead.consentTimestamp).toLocaleString()
                          : '—'}
                      </div>
                    </div>
                  )}
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Status</label>
                  <select className="form-select" value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Site Visit Scheduled">Site Visit Scheduled</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
                <div className="mb-2">
                  <label className="form-label small fw-semibold">Notes</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer border-top">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedLead(null)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={savingEdit}
                  onClick={handleSaveLeadUpdate}
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
