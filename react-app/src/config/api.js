const RENDER_BASE_URL = "https://godrej-blue.onrender.com";

export function getApiEndpoint(route, id) {
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  const isLocalOrRender =
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".onrender.com");

  const base = isLocalOrRender ? "" : RENDER_BASE_URL;

  switch (route) {
    case "enquiry":
      return `${base}/api/enquiry`;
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
}

export async function saveLeadToBackend(leadRecord) {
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
    const existing = JSON.parse(localStorage.getItem("godrej_blue_leads") || "[]");
    existing.unshift(documentToStore);
    localStorage.setItem("godrej_blue_leads", JSON.stringify(existing));
  } catch (err) {
    console.warn("LocalStorage backup failed:", err);
  }

  let savedToMongo = false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(getApiEndpoint("enquiry"), {
      method: "POST",
      mode: "cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(documentToStore),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      if (data.leadId || data.Id) leadId = data.leadId || data.Id;
      savedToMongo = true;
    }
  } catch (err) {
    clearTimeout(timer);
    console.warn("Backend request error/timeout (localStorage fallback preserved):", err);
  }

  return { leadId, savedToMongo };
}
