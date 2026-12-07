import React, { useState, useEffect, useCallback } from 'react';
import { apiUrl } from '../config/api';

function formatISTDisplay(ts) {
  if (!ts) return '-';
  return new Date(ts).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
}

export default function VisitorTracker({ token }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState({
    retentionDays: 60,
    summary: {
      totalVisits: 0,
      uniqueIps: 0,
      visitsToday: 0,
      visits7Days: 0,
      visits30Days: 0,
    },
    visitors: [],
    topPages: [],
    topReferrers: [],
  });

  const fetchVisitors = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams();
      if (startDate) qs.set('startDate', startDate);
      if (endDate) qs.set('endDate', endDate);
      const res = await fetch(apiUrl(`/api/admin/visitors?${qs.toString()}`), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setError('Unable to load visitor analytics.');
        return;
      }
      setData(await res.json());
    } catch {
      setError('Network error loading visitor analytics.');
    } finally {
      setLoading(false);
    }
  }, [token, startDate, endDate]);

  useEffect(() => {
    fetchVisitors();
  }, [fetchVisitors]);

  async function handleExportCsv() {
    const qs = new URLSearchParams();
    if (startDate) qs.set('startDate', startDate);
    if (endDate) qs.set('endDate', endDate);
    const res = await fetch(apiUrl(`/api/admin/visitors/export?${qs.toString()}`), {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `godrej_blue_visitors_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const s = data.summary || {};

  return (
    <div>
      {/* KPI Cards */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Visits', value: s.totalVisits ?? 0, color: '#002e6e' },
          { label: 'Unique IPs', value: s.uniqueIps ?? 0, color: '#7a1c38' },
          { label: 'Today (IST)', value: s.visitsToday ?? 0, color: '#0f766e' },
          { label: 'Last 7 Days', value: s.visits7Days ?? 0, color: '#4338ca' },
          { label: 'Last 30 Days', value: s.visits30Days ?? 0, color: '#0369a1' },
        ].map((kpi) => (
          <div className="col-6 col-md-4 col-lg" key={kpi.label}>
            <div className="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
              <div className="small text-muted fw-semibold">{kpi.label}</div>
              <div className="fs-3 fw-bold" style={{ color: kpi.color }}>{kpi.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Date Range Filter & CSV Export */}
      <div className="card border-0 shadow-sm rounded-3 p-3 bg-white mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-6 col-md-3">
            <label className="form-label small fw-semibold mb-1">Start Date (IST)</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label small fw-semibold mb-1">End Date (IST)</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-3">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary w-100"
              onClick={() => {
                setStartDate('');
                setEndDate('');
              }}
            >
              Reset Dates
            </button>
          </div>
          <div className="col-6 col-md-3">
            <button
              type="button"
              className="btn btn-sm btn-success fw-semibold w-100"
              onClick={handleExportCsv}
            >
              Export Visitors CSV
            </button>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger small">{error}</div>}

      {/* Top Pages & Top Referrers */}
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm rounded-3 bg-white h-100">
            <div className="card-header bg-white fw-bold small">Top Pages</div>
            <ul className="list-group list-group-flush small">
              {(data.topPages || []).length === 0 ? (
                <li className="list-group-item text-muted">No page views yet.</li>
              ) : (
                data.topPages.map((p) => (
                  <li key={p.page} className="list-group-item d-flex justify-content-between align-items-center">
                    <code>{p.page}</code>
                    <span className="badge bg-primary rounded-pill">{p.count}</span>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card border-0 shadow-sm rounded-3 bg-white h-100">
            <div className="card-header bg-white fw-bold small">Top Referrers</div>
            <ul className="list-group list-group-flush small">
              {(data.topReferrers || []).length === 0 ? (
                <li className="list-group-item text-muted">No referrers yet.</li>
              ) : (
                data.topReferrers.map((r) => (
                  <li key={r.referrer} className="list-group-item d-flex justify-content-between align-items-center">
                    <span className="text-truncate me-2">{r.referrer}</span>
                    <span className="badge bg-secondary rounded-pill">{r.count}</span>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Visitors Table */}
      <div className="card border-0 shadow-sm rounded-3 bg-white overflow-hidden">
        <div className="card-header bg-white fw-bold small d-flex justify-content-between">
          <span>Visitors by IP ({data.visitors.length})</span>
          <span className="text-muted fw-normal">Auto-deletes after {data.retentionDays} days</span>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>IP Address</th>
                <th>Visits</th>
                <th>First Visit (IST)</th>
                <th>Last Visit (IST)</th>
                <th>Pages Viewed</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="text-center py-3 text-muted">Loading...</td></tr>
              ) : data.visitors.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-3 text-muted">No visitor records found.</td></tr>
              ) : (
                data.visitors.map((v) => (
                  <tr key={v.ip}>
                    <td className="fw-semibold"><code>{v.ip}</code></td>
                    <td><span className="badge bg-primary">{v.visitCount}</span></td>
                    <td className="text-muted">{formatISTDisplay(v.firstVisit)}</td>
                    <td className="text-muted">{formatISTDisplay(v.lastVisit)}</td>
                    <td>
                      <div className="d-flex flex-wrap gap-1">
                        {(v.pages || []).map((p) => (
                          <span key={p} className="badge bg-light text-dark border">{p}</span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
