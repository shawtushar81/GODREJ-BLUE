/**
 * MongoDB Connection & Lead Storage Configuration
 * ------------------------------------------------
 * Because browsers cannot open direct TCP connections to `mongodb+srv://` URIs,
 * configure your MongoDB Atlas Data API endpoint (or a serverless/API endpoint
 * that uses your `mongodb+srv://shawtushar81_db_user:<db_password>@cluster0.kec0k0p.mongodb.net/?compressors=zlib`
 * connection string) below to store Enquiry and Brochure Download leads.
 */
window.MONGODB_CONFIG = {
  // Enabled by default: posts leads to server.js (/api/enquiry), which stores them in MongoDB
  enabled: true,

  // Backend endpoint connected to MongoDB Atlas (or set an external Atlas Data API / Render URL)
  endpointUrl: "/api/enquiry",

  // Required if using MongoDB Atlas Data API (leave empty if using a custom endpoint)
  apiKey: "",

  // MongoDB Atlas target details
  dataSource: "Cluster0",
  database: "godrej_blue",
  collection: "leads",

  // Local browser storage fallback key (always keeps a copy if offline or unconfigured)
  localBackupKey: "godrej_blue_leads",
};

/**
 * Saves an enquiry or brochure download lead to MongoDB (if configured)
 * and stores a local fallback copy in localStorage.
 *
 * @param {Object} leadRecord - Normalized lead payload from formSubmit.js
 * @returns {Promise<{leadId: string, savedToMongo: boolean}>}
 */
window.saveLeadToMongoDB = async function saveLeadToMongoDB(leadRecord) {
  const cfg = window.MONGODB_CONFIG;
  const leadId =
    leadRecord.leadId ||
    "LEAD_" + Date.now() + "_" + Math.floor(1000 + Math.random() * 9000);

  const documentToStore = {
    _id: leadId,
    ...leadRecord,
    leadId,
    createdAt: leadRecord.createdAt || new Date().toISOString(),
  };

  // 1. Always save a local browser backup
  try {
    const existing = JSON.parse(
      localStorage.getItem(cfg.localBackupKey) || "[]"
    );
    existing.unshift(documentToStore);
    localStorage.setItem(cfg.localBackupKey, JSON.stringify(existing));
  } catch (storageErr) {
    console.warn("LocalStorage backup failed:", storageErr);
  }

  // 2. Send to MongoDB endpoint when configured
  let savedToMongo = false;
  if (cfg.enabled && cfg.endpointUrl) {
    try {
      const isAtlasDataApi =
        cfg.endpointUrl.includes("mongodb-api.com") ||
        cfg.endpointUrl.includes("/action/insertOne");

      const headers = { "Content-Type": "application/json" };
      if (cfg.apiKey) {
        headers["api-key"] = cfg.apiKey;
      }

      const body = isAtlasDataApi
        ? {
            dataSource: cfg.dataSource,
            database: cfg.database,
            collection: cfg.collection,
            document: documentToStore,
          }
        : documentToStore;

      const response = await fetch(cfg.endpointUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });

      if (response.ok) {
        savedToMongo = true;
      } else {
        console.warn("MongoDB endpoint returned status:", response.status);
      }
    } catch (networkErr) {
      console.warn("MongoDB request error (local backup preserved):", networkErr);
    }
  }

  return { leadId, savedToMongo };
};
