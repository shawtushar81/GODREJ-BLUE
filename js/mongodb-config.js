/**
 * Centralized Environment-Aware API & MongoDB Configuration
 * ---------------------------------------------------------
 * - On localhost or *.onrender.com: uses same-origin Node/Express APIs (/api/...).
 * - On Hostinger (https://godrejblue.co):
 *     * backendMode: "render" -> routes to https://godrej-blue.onrender.com/api/...
 *     * backendMode: "php"    -> routes to native Hostinger PHP (api/submit.php & api/leads.php)
 */
window.API_CONFIG = {
  // Set to "render" (external Node + MongoDB backend) or "php" (Hostinger native PHP fallback)
  backendMode: "render",

  // External Node/Express backend base URL
  renderBaseUrl: "https://godrej-blue.onrender.com",

  // Native Hostinger PHP fallback endpoints
  phpSubmitUrl: "api/submit.php",
  phpLeadsUrl: "api/leads.php",
};

window.MONGODB_CONFIG = {
  enabled: true,
  endpointUrl: "https://godrej-blue.onrender.com/api/enquiry",
  apiKey: "",
  dataSource: "Cluster0",
  database: "godrej_blue",
  collection: "leads",
  localBackupKey: "godrej_blue_leads",
  requestTimeoutMs: 12000,
};

/**
 * Resolves the active API URL for both frontend forms and admin.html.
 * @param {"enquiry"|"login"|"stats"|"leads"|"lead"|"export"} route
 * @param {string} [id]
 */
window.getApiEndpoint = function getApiEndpoint(route, id) {
  const cfg = window.API_CONFIG;
  const host = window.location.hostname;
  const isLocalOrRender =
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".onrender.com");

  if (!isLocalOrRender && cfg.backendMode === "php") {
    if (route === "enquiry") return cfg.phpSubmitUrl;
    if (route === "login") return `${cfg.phpLeadsUrl}?action=login`;
    if (route === "stats") return `${cfg.phpLeadsUrl}?action=stats`;
    if (route === "export") return `${cfg.phpLeadsUrl}?action=export`;
    if (route === "lead" && id) return `${cfg.phpLeadsUrl}?id=${encodeURIComponent(id)}`;
    return `${cfg.phpLeadsUrl}?action=leads`;
  }

  const base = isLocalOrRender ? "" : cfg.renderBaseUrl.replace(/\/+$/, "");
  switch (route) {
    case "enquiry":
      return isLocalOrRender ? "/api/enquiry" : window.MONGODB_CONFIG.endpointUrl || `${base}/api/enquiry`;
    case "login":
      return `${base}/api/admin/login`;
    case "stats":
      return `${base}/api/admin/stats`;
    case "export":
      return `${base}/api/admin/export`;
    case "lead":
      return `${base}/api/admin/leads/${encodeURIComponent(id || "")}`;
    case "leads":
    default:
      return `${base}/api/admin/leads`;
  }
};

/**
 * Saves an enquiry or brochure download lead to the configured backend
 * (Render MongoDB or PHP fallback) and stores a localStorage backup.
 */
window.saveLeadToMongoDB = async function saveLeadToMongoDB(leadRecord) {
  const cfg = window.MONGODB_CONFIG;
  let leadId =
    leadRecord.leadId ||
    "LEAD_" + Date.now() + "_" + Math.floor(1000 + Math.random() * 9000);

  const documentToStore = {
    _id: leadId,
    ...leadRecord,
    leadId,
    createdAt: leadRecord.createdAt || new Date().toISOString(),
  };

  // 1. Always save local browser backup
  try {
    const existing = JSON.parse(
      localStorage.getItem(cfg.localBackupKey) || "[]"
    );
    existing.unshift(documentToStore);
    localStorage.setItem(cfg.localBackupKey, JSON.stringify(existing));
  } catch (storageErr) {
    console.warn("LocalStorage backup failed:", storageErr);
  }

  // 2. Send to active backend endpoint via CORS POST
  let savedToMongo = false;
  const targetUrl = window.getApiEndpoint("enquiry");

  if (cfg.enabled && targetUrl) {
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      cfg.requestTimeoutMs || 12000
    );

    try {
      const headers = { "Content-Type": "application/json" };
      if (cfg.apiKey) headers["api-key"] = cfg.apiKey;

      const response = await fetch(targetUrl, {
        method: "POST",
        mode: "cors",
        headers,
        body: JSON.stringify(documentToStore),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.status === 200 || response.status === 201 || response.ok) {
        const result = await response.json().catch(() => ({}));
        if (result && (result.leadId || result.Id)) {
          leadId = result.leadId || result.Id;
        }
        savedToMongo = true;
      }
    } catch (networkErr) {
      clearTimeout(timeoutId);
      console.warn(
        "Primary backend error/timeout (localStorage fallback preserved):",
        networkErr
      );
    }
  }

  return { leadId, savedToMongo };
};
