import React, { useState, useEffect, useRef, useCallback } from 'react';
import { apiUrl } from '../config/api';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default function VisitorMap({ token }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [pageFilter, setPageFilter] = useState('all');
  const [referrerFilter, setReferrerFilter] = useState('all');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState({
    totalViews: 0,
    uniqueVisitors: 0,
    mappableVisitors: 0,
    geoDbLoaded: false,
    retentionDays: 60,
    filters: { pages: [], referrers: [] },
    visitors: [],
  });
  const [expandedHash, setExpandedHash] = useState(null);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);

  const fetchVisitors = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams();
      if (startDate) qs.set('startDate', startDate);
      if (endDate) qs.set('endDate', endDate);
      if (pageFilter && pageFilter !== 'all') qs.set('page', pageFilter);
      if (referrerFilter && referrerFilter !== 'all') qs.set('referrer', referrerFilter);

      const res = await fetch(apiUrl(`/api/admin/visitors?${qs.toString()}`), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setError('Unable to load visitor analytics.');
        return;
      }
      const json = await res.json();
      setData(json);
    } catch {
      setError('Network error loading visitor map.');
    } finally {
      setLoading(false);
    }
  }, [token, startDate, endDate, pageFilter, referrerFilter]);

  useEffect(() => {
    fetchVisitors();
  }, [fetchVisitors]);

  useEffect(() => {
    if (typeof window === 'undefined' || !mapContainerRef.current) return;
    let active = true;

    (async () => {
      const L = (await import('leaflet')).default;
      await import('leaflet/dist/leaflet.css');
      if (!active || !mapContainerRef.current) return;

      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: [22.57, 88.36],
          zoom: 4,
          scrollWheelZoom: true,
        });
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 18,
        }).addTo(map);
        layerGroupRef.current = L.layerGroup().addTo(map);
        mapInstanceRef.current = map;
      }

      const layerGroup = layerGroupRef.current;
      layerGroup.clearLayers();

      const mappable = (data.visitors || []).filter(
        (v) => typeof v.lat === 'number' && typeof v.lng === 'number'
      );

      mappable.forEach((v) => {
        const radius = Math.min(34, 7 + Math.sqrt(v.visitCount) * 5);
        const circle = L.circleMarker([v.lat, v.lng], {
          radius,
          color: '#002e6e',
          weight: 2,
          fillColor: '#7a1c38',
          fillOpacity: 0.65,
        });

        const visitsHtml = (v.visits || [])
          .slice(0, 15)
          .map(
            (item) =>
              `<li style="margin-bottom:3px;"><code>${escapeHtml(item.page)}</code> — <span style="color:#64748b;">${escapeHtml(
                new Date(item.timestamp).toLocaleString()
              )}</span></li>`
          )
          .join('');

        circle.bindPopup(
          `<div style="min-width:220px;max-height:240px;overflow:auto;font-size:12px;">
            <div style="font-weight:700;color:#001f4d;margin-bottom:4px;">
              ${escapeHtml(v.city)}, ${escapeHtml(v.country)}
            </div>
            <div style="margin-bottom:6px;color:#475569;">
              Visitor: <code>${escapeHtml(v.shortId)}</code> • Visits: <strong>${v.visitCount}</strong>
            </div>
            <ul style="padding-left:16px;margin:0;">${visitsHtml}</ul>
          </div>`
        );
        circle.addTo(layerGroup);
      });

      if (mappable.length > 0) {
        const bounds = L.latLngBounds(mappable.map((v) => [v.lat, v.lng]));
        mapInstanceRef.current.fitBounds(bounds, { padding: [36, 36], maxZoom: 10 });
      }
    })();

    return () => {
      active = false;
    };
  }, [data.visitors]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div>
      {/* KPI Summary */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
            <div className="small text-muted fw-semibold">Total Page Views</div>
            <div className="fs-3 fw-bold" style={{ color: '#002e6e' }}>{data.totalViews}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
            <div className="small text-muted fw-semibold">Unique Hashed Visitors</div>
            <div className="fs-3 fw-bold" style={{ color: '#7a1c38' }}>{data.uniqueVisitors}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
            <div className="small text-muted fw-semibold">Mapped Circles</div>
            <div className="fs-3 fw-bold text-success">{data.mappableVisitors}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
            <div className="small text-muted fw-semibold">GeoLite2 &amp; Retention</div>
            <div className="small fw-bold mt-1 text-dark">
              {data.geoDbLoaded ? 'GeoLite2 Active' : 'GeoLite2 DB Not Added'}
            </div>
            <div className="small text-muted">Auto-delete: {data.retentionDays} days</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card border-0 shadow-sm rounded-3 p-3 bg-white mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-6 col-md-2">
            <label className="form-label small fw-semibold mb-1">Start Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label small fw-semibold mb-1">End Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Page</label>
            <select
              className="form-select form-select-sm"
              value={pageFilter}
              onChange={(e) => setPageFilter(e.target.value)}
            >
              <option value="all">All Pages</option>
              {(data.filters?.pages || []).map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Referrer</label>
            <select
              className="form-select form-select-sm"
              value={referrerFilter}
              onChange={(e) => setReferrerFilter(e.target.value)}
            >
              <option value="all">All Referrers</option>
              {(data.filters?.referrers || []).map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div className="col-md-2 d-flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary w-100"
              onClick={() => {
                setStartDate('');
                setEndDate('');
                setPageFilter('all');
                setReferrerFilter('all');
              }}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger small">{error}</div>}
      {!data.geoDbLoaded && (
        <div className="alert alert-warning small">
          <strong>GeoLite2 database not found:</strong> Place <code>GeoLite2-City.mmdb</code> in{' '}
          <code>backend/data/GeoLite2-City.mmdb</code> (or set <code>GEOLITE2_DB_PATH</code>) to plot approximate city coordinates on the map.
        </div>
      )}

      {/* Leaflet Map */}
      <div className="card border-0 shadow-sm rounded-3 bg-white overflow-hidden mb-4">
        <div
          ref={mapContainerRef}
          style={{ width: '100%', height: '420px', zIndex: 1 }}
        />
      </div>

      {/* Grouped Hashed Visitors Table */}
      <div className="card border-0 shadow-sm rounded-3 bg-white overflow-hidden">
        <div className="card-header bg-white fw-bold small">
          Grouped Visitors by Salted SHA-256 Hash ({data.visitors.length})
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>Visitor Hash</th>
                <th>Approx. Location</th>
                <th>Visits</th>
                <th>Last Seen</th>
                <th className="text-end">Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="text-center py-3 text-muted">Loading...</td></tr>
              ) : data.visitors.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-3 text-muted">No visitor data matching filters.</td></tr>
              ) : (
                data.visitors.map((v) => {
                  const isOpen = expandedHash === v.ipHash;
                  return (
                    <React.Fragment key={v.ipHash}>
                      <tr>
                        <td><code>{v.shortId}…</code></td>
                        <td>{v.city}, {v.country}</td>
                        <td><span className="badge bg-primary">{v.visitCount}</span></td>
                        <td className="text-muted">{new Date(v.lastSeen).toLocaleString()}</td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => setExpandedHash(isOpen ? null : v.ipHash)}
                          >
                            {isOpen ? 'Hide Pages' : 'View Pages'}
                          </button>
                        </td>
                      </tr>
                      {isOpen && (
                        <tr>
                          <td colSpan="5" className="bg-light">
                            <ul className="mb-0 small">
                              {(v.visits || []).map((item, idx) => (
                                <li key={idx}>
                                  <code>{item.page}</code> (Referrer: {item.referrer}) — {new Date(item.timestamp).toLocaleString()}
                                </li>
                              ))}
                            </ul>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
