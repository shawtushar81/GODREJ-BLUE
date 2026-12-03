/**
 * Hostinger Native PHP API Configuration
 * --------------------------------------
 * Self-contained configuration for Hostinger Apache/LiteSpeed hosting.
 * Routes all enquiry, brochure download, and admin panel requests to /api/*.php.
 */
window.API_CONFIG = {
  backendMode: "php",
  phpSubmitUrl: "api/submit.php",
  phpLoginUrl: "api/login.php",
  phpLeadsUrl: "api/leads.php",
};

window.MONGODB_CONFIG = {
  enabled: true,
  endpointUrl: "api/submit.php",
  localBackupKey: "godrej_blue_leads",
  requestTimeoutMs: 12000,
};

/**
 * Resolves the active PHP API URL for frontend forms and admin.html.
 * @param {"enquiry"|"login"|"stats"|"leads"|"lead"|"export"} route
 * @param {string} [id]
 */
window.getApiEndpoint = function getApiEndpoint(route, id) {
  const cfg = window.API_CONFIG;
  switch (route) {
    case "enquiry":
      return cfg.phpSubmitUrl;
    case "login":
      return cfg.phpLoginUrl;
    case "stats":
      return `${cfg.phpLeadsUrl}?action=stats`;
    case "export":
      return `${cfg.phpLeadsUrl}?action=export`;
    case "lead":
      return `${cfg.phpLeadsUrl}?id=${encodeURIComponent(id || "")}`;
    case "leads":
    default:
      return `${cfg.phpLeadsUrl}?action=leads`;
  }
};

/**
 * Sends an enquiry or brochure download lead to /api/submit.php
 * and keeps a localStorage backup if the request fails.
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

  try {
    const existing = JSON.parse(
      localStorage.getItem(cfg.localBackupKey) || "[]"
    );
    existing.unshift(documentToStore);
    localStorage.setItem(cfg.localBackupKey, JSON.stringify(existing));
  } catch (storageErr) {
    console.warn("LocalStorage backup failed:", storageErr);
  }

  let savedToBackend = false;
  const targetUrl = window.getApiEndpoint("enquiry");
  if (cfg.enabled && targetUrl) {
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      cfg.requestTimeoutMs || 12000
    );

    try {
      const response = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(documentToStore),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const result = await response.json().catch(() => ({}));
        if (result && (result.leadId || result.Id)) {
          leadId = result.leadId || result.Id;
        }
        savedToBackend = true;
      } else {
        console.warn("Submit endpoint returned status:", response.status);
      }
    } catch (networkErr) {
      clearTimeout(timeoutId);
      console.warn("Submit request failed (localStorage fallback preserved):", networkErr);
    }
  }

  return { leadId, savedToMongo: savedToBackend };
};
