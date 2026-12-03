import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getApiEndpoint } from "../config/api";

export default function AdminPage() {
  const [token, setToken] = useState(() => localStorage.getItem("godrej_admin_token") || "");
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("godrej@2026");
  const [loginErr, setLoginErr] = useState("");
  const [stats, setStats] = useState({ total: 0, brochures: 0, enquiries: 0, today: 0, sameIpLeads: 0, dbConnected: false });
  const [leads, setLeads] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  async function loadDashboard() {
    try {
      const [sRes, lRes] = await Promise.all([
        fetch(getApiEndpoint("stats"), { mode: "cors" }),
        fetch(`${getApiEndpoint("leads")}?filter=${encodeURIComponent(filter)}&search=${encodeURIComponent(search)}`, { mode: "cors" }),
      ]);
      const sData = await sRes.json();
      const lData = await lRes.json();
      if (sData.success) setStats(sData);
      if (lData.success) setLeads(lData.leads || []);
    } catch (err) {
      console.error("Admin load error:", err);
    }
  }

  useEffect(() => {
    if (token) loadDashboard();
  }, [token, filter, search]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginErr("");
    try {
      const res = await fetch(getApiEndpoint("login"), {
        method: "POST",
        mode: "cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem("godrej_admin_token", data.token);
        setToken(data.token);
      } else {
        setLoginErr(data.message || "Invalid credentials");
      }
    } catch {
      setLoginErr("Unable to reach backend");
    }
  }

  async function updateLead(id, patch) {
    await fetch(getApiEndpoint("lead", id), {
      method: "PATCH",
      mode: "cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    loadDashboard();
  }

  async function deleteLead(id) {
    if (!window.confirm("Delete this lead?")) return;
    await fetch(getApiEndpoint("lead", id), { method: "DELETE", mode: "cors" });
    loadDashboard();
  }

  if (!token) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center p-4" style={{ background: "#061729" }}>
        <div className="prd-card" style={{ maxWidth: 400, width: "100%" }}>
          <h2 className="h4 fw-bold text-center mb-1" style={{ color: "#0a2540" }}>Admin Authentication</h2>
          <p className="small text-muted text-center mb-3">Sign in to view leads &amp; Same-IP red marks</p>
          {loginErr && <div className="alert alert-danger py-2 small">{loginErr}</div>}
          <form onSubmit={handleLogin} className="d-flex flex-column gap-3">
            <div>
              <label className="form-label small fw-bold">Username</label>
              <input className="form-control" value={username} onChange={(e) => setUsername(e.target.value)} required />
            </div>
            <div>
              <label className="form-label small fw-bold">Password</label>
              <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="btn text-white fw-bold" style={{ background: "#0a2540" }}>Sign In</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100" style={{ background: "#f8fafc" }}>
      <header className="bg-white border-bottom py-3">
        <div className="container d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <strong style={{ color: "#0a2540", fontSize: 18 }}>GODREJ BLUE &bull; Admin Portal</strong>
            <div className="small text-muted">
              {stats.dbConnected ? "🟢 MongoDB Atlas Connected" : "🟡 Local Backup Active"}
            </div>
          </div>
          <div className="d-flex gap-2">
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={loadDashboard}>Refresh</button>
            <a href={getApiEndpoint("export")} className="btn btn-sm text-white" style={{ background: "#009cb2" }}>Export CSV</a>
            <Link to="/" className="btn btn-outline-primary btn-sm">Website</Link>
            <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => { localStorage.removeItem("godrej_admin_token"); setToken(""); }}>Logout</button>
          </div>
        </div>
      </header>

      <main className="container py-4">
        <div className="row g-3 mb-4">
          {[
            ["Total Leads", stats.total, "#0a2540"],
            ["Brochures", stats.brochures, "#009cb2"],
            ["Enquiries", stats.enquiries, "#3b82f6"],
            ["Today", stats.today, "#10b981"],
            ["Same-IP Red Marks", stats.sameIpLeads, "#dc2626"],
          ].map(([label, val, color]) => (
            <div key={label} className="col">
              <div className="prd-card p-3">
                <div className="small text-muted fw-bold text-uppercase">{label}</div>
                <div className="h3 fw-bold mb-0" style={{ color }}>{val || 0}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="prd-card p-3 mb-3 d-flex flex-wrap gap-2 justify-content-between align-items-center">
          <input
            type="text"
            className="form-control"
            style={{ maxWidth: 320 }}
            placeholder="Search name, phone, email, IP..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="d-flex gap-2 flex-wrap">
            {[
              ["all", "All"],
              ["brochure", "Brochures"],
              ["enquiry", "Enquiries"],
              ["today", "Today"],
              ["same_ip", `🔴 Same IP (${stats.sameIpLeads || 0})`],
            ].map(([k, l]) => (
              <button key={k} type="button" className={`cost-pill ${filter === k ? "active" : ""}`} onClick={() => setFilter(k)}>
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="prd-card p-0 overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover mb-0 align-middle">
              <thead className="table-light">
                <tr>
                  <th className="text-center">#</th>
                  <th>Lead &amp; IP</th>
                  <th>Contact</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Notes</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-4 text-muted">No leads found.</td></tr>
                ) : (
                  leads.map((l, idx) => (
                    <tr key={l._id} style={l.isDuplicateIp ? { background: "#fff5f5" } : undefined}>
                      <td className="text-center">
                        <span
                          className="badge"
                          style={
                            l.isDuplicateIp
                              ? { background: "#fee2e2", color: "#b91c1c", border: "1.5px solid #ef4444", fontWeight: 800 }
                              : { background: "#f1f5f9", color: "#475569" }
                          }
                        >
                          #{idx + 1}
                        </span>
                      </td>
                      <td>
                        <div className="fw-bold">{l.name}</div>
                        <div className="small text-muted">
                          IP: <strong style={l.isDuplicateIp ? { color: "#dc2626" } : undefined}>{l.ip || "N/A"}</strong>
                          {l.isDuplicateIp && (
                            <span className="ms-2 badge bg-danger">Same IP ({l.sameIpCount})</span>
                          )}
                        </div>
                      </td>
                      <td className="small">
                        <div>{l.phone}</div>
                        <div className="text-muted">{l.email}</div>
                      </td>
                      <td>
                        <span className="badge bg-info text-dark">{l.downloadBrochure ? "Brochure" : "Enquiry"}</span>
                      </td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={l.status || "New"}
                          onChange={(e) => updateLead(l._id, { status: e.target.value })}
                        >
                          {["New", "Contacted", "In Follow-Up", "Site Visit Scheduled", "Booked", "Not Interested"].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          defaultValue={l.notes || ""}
                          placeholder="Add note..."
                          onBlur={(e) => updateLead(l._id, { notes: e.target.value })}
                        />
                      </td>
                      <td className="text-end">
                        <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => deleteLead(l._id)}>Del</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
