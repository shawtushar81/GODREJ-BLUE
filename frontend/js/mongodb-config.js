/**
 * MongoDB Connection & Lead Storage Configuration
 * ------------------------------------------------
 * Routes all enquiry and brochure download submissions from the Hostinger
 * static frontend to the Express/MongoDB backend hosted on Render.
 */
window.MONGODB_CONFIG = {
  enabled: true,

  // Render Express/MongoDB backend endpoint
  endpointUrl: "https://godrej-blue.onrender.com/api/enquiry",

  // Optional API key (not required for the Render Express endpoint)
  apiKey: "",

  // MongoDB Atlas target details
  dataSource: "Cluster0",
  database: "godrej_blue",
  collection: "leads",

  // Local browser storage fallback key (always keeps a copy if Render is waking up or offline)
  localBackupKey: "godrej_blue_leads",

  // Cold-start timeout in ms (allows Render free tier time to wake up before falling back)
  requestTimeoutMs: 12000,
};

/**
 * Saves an enquiry or brochure download lead to the Render MongoDB backend
 * and stores a local fallback copy in localStorage.
 *
 * @param {Object} leadRecord - Normalized lead payload from formSubmit.js
 * @returns {Promise<{leadId: string, savedToMongo: boolean}>}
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

  // 1. Always save a local browser backup so leads are never lost on cold start/offline
  try {
    const existing = JSON.parse(
      localStorage.getItem(cfg.localBackupKey) || "[]"
    );
    existing.unshift(documentToStore);
    localStorage.setItem(cfg.localBackupKey, JSON.stringify(existing));
  } catch (storageErr) {
    console.warn("LocalStorage backup failed:", storageErr);
  }

  // 2. Send to Render MongoDB backend via CORS POST
  // (Automatically uses local backend when running on localhost, or Render on production)
  let savedToMongo = false;
  const isLocalHost =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";
  const targetEndpoint = isLocalHost
    ? (window.location.port === "8080" ? "/api/enquiry" : "http://localhost:8080/api/enquiry")
    : cfg.endpointUrl;

  if (cfg.enabled && targetEndpoint) {
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      cfg.requestTimeoutMs || 12000
    );

    try {
      const headers = { "Content-Type": "application/json" };
      if (cfg.apiKey) {
        headers["api-key"] = cfg.apiKey;
      }

      const response = await fetch(targetEndpoint, {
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
      } else {
        console.warn("Backend endpoint returned status:", response.status);
      }
    } catch (networkErr) {
      clearTimeout(timeoutId);
      console.warn(
        "Backend request error/timeout (localStorage fallback preserved):",
        networkErr
      );
    }
  }

  return { leadId, savedToMongo };
};
