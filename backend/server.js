const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const { MongoClient } = require('mongodb');
const dotenv = require('dotenv');

// Load backend/.env first, then repo root .env as fallback (without overriding platform env vars)
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 8080;
const DB_NAME = process.env.DB_NAME || 'godrej_blue';
const MONGODB_URI = (process.env.MONGODB_URI || '').trim();
const ADMIN_USER = (process.env.ADMIN_USER || 'admin').trim();
const ADMIN_PASS = process.env.ADMIN_PASS || '';
const AUTH_SECRET =
  process.env.ADMIN_TOKEN_SECRET ||
  ADMIN_PASS ||
  crypto.randomBytes(32).toString('hex');
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);

// Enforce canonical HTTPS + non-www domain in production
app.use((req, res, next) => {
  const host = (req.headers.host || '').toLowerCase();
  const proto = (req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();

  if (IS_PRODUCTION && (host.startsWith('www.') || proto === 'http')) {
    const cleanHost = host.replace(/^www\./, '');
    return res.redirect(301, `https://${cleanHost}${req.originalUrl}`);
  }

  // Baseline security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (IS_PRODUCTION) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  if (req.path.startsWith('/admin') || req.path.startsWith('/api/')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
  next();
});

// Lightweight zero-dependency IP rate limiter
function createRateLimiter({ windowMs, max, message }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits.entries()) {
      if (now > v.resetAt) hits.delete(k);
    }
  }, Math.min(windowMs, 60000)).unref();

  return (req, res, next) => {
    const ip = extractRealIp(req) || 'unknown';
    const now = Date.now();
    const record = hits.get(ip);
    if (!record || now > record.resetAt) {
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }
    record.count += 1;
    if (record.count > max) {
      return res.status(429).json({ success: false, message });
    }
    next();
  };
}

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many login attempts. Please try again in 15 minutes.',
});
const enquiryLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 15,
  message: 'Too many enquiries submitted. Please wait a few minutes before retrying.',
});
const pageviewLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: 'Rate limit exceeded.',
});

const PROD_ALLOWED_ORIGINS = [
  'https://godrejblue.co',
  'http://godrejblue.co',
  'https://www.godrejblue.co',
  'http://www.godrejblue.co',
  'https://godrej-blue.onrender.com',
];

const DEV_ALLOWED_ORIGINS = [
  'http://localhost:8080',
  'http://127.0.0.1:8080',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
];

const ALLOWED_ORIGINS = IS_PRODUCTION
  ? PROD_ALLOWED_ORIGINS
  : [...PROD_ALLOWED_ORIGINS, ...DEV_ALLOWED_ORIGINS];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }
    console.warn(`⚠️ [CORS] Blocked request from disallowed origin: ${origin}`);
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'api-key'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ==========================================
// Authentication & Security Helpers
// ==========================================
function safeCompareStrings(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a || '')).digest();
  const hashB = crypto.createHash('sha256').update(String(b || '')).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signAdminToken(payload) {
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifyAdminToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return null;
  }
  const [encodedPayload, providedSig] = token.split('.');
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  if (!safeCompareStrings(providedSig, expectedSig)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  const decoded = verifyAdminToken(token);
  if (!decoded) {
    console.warn(`🔒 [Auth] Unauthorized access attempt to ${req.method} ${req.originalUrl}`);
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please sign in as administrator.',
    });
  }

  req.adminUser = decoded;
  next();
}

function annotateDuplicateIps(leads) {
  const ipCounts = {};
  leads.forEach((lead) => {
    const ip = (lead.ip || '').trim();
    if (ip) {
      ipCounts[ip] = (ipCounts[ip] || 0) + 1;
    }
  });

  return leads.map((lead) => {
    const ip = (lead.ip || '').trim();
    const count = ip ? ipCounts[ip] || 1 : 1;
    const isDuplicateIp = Boolean(ip && count >= 2);
    return {
      ...lead,
      sameIpCount: count,
      isDuplicateIp,
      redMark: isDuplicateIp,
    };
  });
}

// ==========================================
// MongoDB Atlas Connection
// ==========================================
let dbClient = null;
let db = null;
let isConnected = false;

function normalizeMongoUri(uri) {
  if (!uri) return uri;
  const match = uri.match(/^(mongodb(?:\+srv)?:\/\/)([^:@]+):(.+)@([^/@]+.*)$/);
  if (!match) return uri;
  const [, prefix, user, rawPass, rest] = match;
  const cleanPass = rawPass.replace(/^<(.+)>$/, '$1');
  const encodedPass = cleanPass.includes('%') ? cleanPass : encodeURIComponent(cleanPass);
  return `${prefix}${user}:${encodedPass}@${rest}`;
}

async function connectToMongo() {
  const rawUri = (process.env.MONGODB_URI || MONGODB_URI || '').trim();
  const currentUri = normalizeMongoUri(rawUri);

  if (!currentUri || currentUri.includes('<db_password>')) {
    isConnected = false;
    console.error('❌ [MongoDB] MONGODB_URI is missing or contains placeholder <db_password>.');
    return;
  }

  try {
    console.log('⏳ [MongoDB] Connecting to MongoDB Atlas...');
    dbClient = new MongoClient(currentUri, { serverSelectionTimeoutMS: 8000 });
    await dbClient.connect();
    db = dbClient.db(DB_NAME);
    await db.command({ ping: 1 });
    isConnected = true;
    console.log(`✅ [MongoDB] Connected to database: "${DB_NAME}"`);

    const leadsCollection = db.collection('leads');
    await leadsCollection.createIndex({ createdAt: -1 });
    await leadsCollection.createIndex({ email: 1 });
    await leadsCollection.createIndex({ ip: 1 });
    await leadsCollection.createIndex({ actionType: 1 });
    await leadsCollection.createIndex({ status: 1 });
    await leadsCollection.createIndex({ requestId: 1 }, { sparse: true });

    const ipCollection = db.collection('ip_tracking');
    await ipCollection.createIndex({ ip: 1 }, { unique: true });
    await ipCollection.createIndex({ isRedMarked: 1 });

    const pageViewsCollection = db.collection('page_views');
    await pageViewsCollection.createIndex(
      { timestamp: 1 },
      { expireAfterSeconds: 60 * 24 * 60 * 60 }
    );
    await pageViewsCollection.createIndex({ ip: 1 });
    await pageViewsCollection.createIndex({ page: 1 });
    await pageViewsCollection.createIndex({ referrer: 1 });

    console.log('🗄️  [MongoDB] Database indexes verified on "leads", "ip_tracking" & "page_views" (60d TTL)');
  } catch (err) {
    isConnected = false;
    db = null;
    console.error('❌ [MongoDB] Connection error:', err.message);
    setTimeout(connectToMongo, 30000);
  }
}

connectToMongo();

function ensureDbConnected(res) {
  if (!isConnected || !db) {
    console.error('❌ [MongoDB] Database unavailable during request.');
    res.status(503).json({
      success: false,
      savedToDatabase: false,
      message: 'Unable to save enquiry. Please try again.',
    });
    return false;
  }
  return true;
}

async function getAllLeadsFromMongo() {
  return await db.collection('leads').find().sort({ createdAt: -1 }).toArray();
}

// ==========================================
// 1. Submit Enquiry / Brochure Download
// ==========================================
app.post('/api/enquiry', enquiryLimiter, async (req, res) => {
  try {
    const body = req.body || {};
    const fd = body.formData || {};

    // Honeypot spam protection
    if (body.hp_field && String(body.hp_field).trim() !== '') {
      return res.status(400).json({
        success: false,
        savedToDatabase: false,
        message: 'Invalid submission.',
      });
    }

    const firstName = (
      body.firstName ||
      fd.firstName ||
      body.txt_firstname ||
      ''
    )
      .toString()
      .trim();
    const lastName = (body.lastName || fd.lastName || body.txt_lastname || '')
      .toString()
      .trim();
    const name = (
      body.name ||
      [firstName, lastName].filter(Boolean).join(' ')
    )
      .toString()
      .trim();

    const email = (body.email || fd.email || body.txt_email || '')
      .toString()
      .trim();

    const rawPhoneInput = (
      body.rawMobile ||
      body.mobile ||
      body.phone ||
      fd.phone ||
      body.txt_mobile ||
      ''
    )
      .toString()
      .trim();
    const rawMobile = rawPhoneInput.replace(/\D/g, '');

    const countryCode = (
      body.countryCode ||
      fd.countryCode ||
      body.txt_countrycode ||
      '+91'
    )
      .toString()
      .trim();
    const country = (
      body.country ||
      fd.country ||
      body.txt_country ||
      'India'
    )
      .toString()
      .trim();

    const downloadFileType = (
      body.download_file_type ||
      body.actionType ||
      body.download ||
      fd.download_file_type ||
      ''
    )
      .toString()
      .trim()
      .toLowerCase();
    const isBrochure =
      downloadFileType === 'brochure' ||
      body.brochure === 'brochure' ||
      body.downloadBrochure === true;
    const actionType = isBrochure ? 'brochure' : 'enquiry';

    // Strict input validation
    if (!name || name.length < 2) {
      console.warn('⚠️ [Enquiry Validation] Missing or invalid customer name.');
      return res.status(400).json({
        success: false,
        savedToDatabase: false,
        message: 'Please enter a valid customer name.',
      });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      console.warn('⚠️ [Enquiry Validation] Invalid email format.');
      return res.status(400).json({
        success: false,
        savedToDatabase: false,
        message: 'Please enter a valid email address.',
      });
    }
    if (!rawMobile || rawMobile.length < 7 || rawMobile.length > 15) {
      console.warn('⚠️ [Enquiry Validation] Invalid mobile number.');
      return res.status(400).json({
        success: false,
        savedToDatabase: false,
        message: 'Please enter a valid mobile number (7-15 digits).',
      });
    }

    const campaignName = String(body.campaignName || '').trim().slice(0, 120);
    const consentGranted =
      body.consent === true ||
      body.consent === 'true' ||
      body.dpdpConsent === true ||
      body.whatsappConsent === true;
    if (campaignName === 'Godrej Blue Blog Campaign' && !consentGranted) {
      return res.status(400).json({
        success: false,
        savedToDatabase: false,
        message: 'Please accept the Consent to Contact before submitting.',
      });
    }

    // Database must be connected before accepting enquiry
    if (!ensureDbConnected(res)) {
      return;
    }

    const requestId = (body.requestId || '').toString().trim();
    const leadsCollection = db.collection('leads');

    // Idempotency / duplicate-click protection
    if (requestId) {
      const existingByReq = await leadsCollection.findOne({ requestId });
      if (existingByReq) {
        return res.status(200).json({
          success: true,
          savedToDatabase: true,
          leadId: existingByReq.leadId || existingByReq._id,
          Id: existingByReq.leadId || existingByReq._id,
          actionType: existingByReq.actionType || actionType,
          downloadBrochure: Boolean(existingByReq.downloadBrochure),
          duplicatePrevented: true,
          message: 'Enquiry submitted successfully',
        });
      }
    }

    const tenSecondsAgo = new Date(Date.now() - 10000);
    const recentDuplicate = await leadsCollection.findOne({
      rawMobile,
      actionType,
      createdAt: { $gte: tenSecondsAgo },
    });
    if (recentDuplicate) {
      return res.status(200).json({
        success: true,
        savedToDatabase: true,
        leadId: recentDuplicate.leadId || recentDuplicate._id,
        Id: recentDuplicate.leadId || recentDuplicate._id,
        actionType: recentDuplicate.actionType || actionType,
        downloadBrochure: Boolean(recentDuplicate.downloadBrochure),
        duplicatePrevented: true,
        message: 'Enquiry submitted successfully',
      });
    }

    // Always derive IP server-side; never trust client body.userIPAddress
    const clientIp = extractRealIp(req);

    const leadId =
      'LEAD_' + Date.now() + '_' + crypto.randomInt(1000, 9999);
    const now = new Date();
    const landingPageURL = (
      body.landingPageURL ||
      fd.landingPageURL ||
      body.websiteName ||
      body.WEB_URL ||
      req.headers.referer ||
      ''
    )
      .toString()
      .trim();

    const leadDoc = {
      _id: leadId,
      leadId,
      name,
      firstName: firstName || name.split(' ')[0] || '',
      lastName: lastName || name.split(' ').slice(1).join(' ') || '',
      email,
      phone: `${countryCode} ${rawMobile}`,
      countryCode,
      rawMobile,
      country,
      actionType,
      downloadBrochure: isBrochure,
      whatsappConsent:
        body.whatsappConsent === true ||
        body.whatsapp_check === 'on' ||
        body.whatsapp_check === true ||
        fd.optIn === 'Yes' ||
        body.optIn === 'Yes',
      dpdpConsent: body.dpdpConsent === true || consentGranted,
      consentGranted,
      consentTimestamp: consentGranted ? now : null,
      campaignName: campaignName || '',
      sourceArticleTitle: String(body.sourceArticleTitle || '').trim().slice(0, 200),
      sourceArticleSlug: String(body.sourceArticleSlug || '').trim().slice(0, 140),
      sourceArticleUrl: String(body.sourceArticleUrl || '').trim().slice(0, 300),
      primaryKeyword: String(body.primaryKeyword || '').trim().slice(0, 140),
      formPlacement: String(body.formPlacement || '').trim().slice(0, 60),
      preferredConfiguration: String(body.preferredConfiguration || '').trim().slice(0, 60),
      buyingTimeline: String(body.buyingTimeline || '').trim().slice(0, 60),
      preferredLocation: String(body.preferredLocation || '').trim().slice(0, 100),
      leadRecipient: 'Godrej Properties sales team',
      campaignId: body.addCode || body.Campaign_ID || fd.property?.addCode || '95458',
      projId: body.projCode || body.projid || fd.property?.projCode || 'a1lId000000TNMwIAO',
      gclid: body.gclid || fd.googleGCLID || '',
      utmTerm: body.utm_term || '',
      utmContent: body.utm_content || '',
      referrer: body.referrer_client || '',
      webUrl: landingPageURL,
      landingPageURL,
      ip: clientIp,
      userAgent: req.headers['user-agent'] || '',
      status: 'New',
      notes: '',
      ...(requestId ? { requestId } : {}),
      createdAt: now,
      submittedAt: now,
      updatedAt: now,
    };

    const insertResult = await leadsCollection.insertOne(leadDoc);
    if (!insertResult || !insertResult.acknowledged || !insertResult.insertedId) {
      console.error('❌ [MongoDB] Lead insert was not acknowledged.');
      return res.status(500).json({
        success: false,
        savedToDatabase: false,
        message: 'Unable to save enquiry. Please try again.',
      });
    }

    let sameIpCount = 1;
    let isDuplicateIp = false;

    if (clientIp) {
      try {
        sameIpCount = await leadsCollection.countDocuments({ ip: clientIp });
        isDuplicateIp = sameIpCount >= 2;

        await db.collection('ip_tracking').updateOne(
          { ip: clientIp },
          {
            $set: {
              ip: clientIp,
              totalSubmissions: sameIpCount,
              isRedMarked: isDuplicateIp,
              lastSeenAt: now,
            },
            $inc: {
              enquiryCount: isBrochure ? 0 : 1,
              brochureCount: isBrochure ? 1 : 0,
            },
            $addToSet: { leadIds: leadId },
          },
          { upsert: true }
        );

        await leadsCollection.updateMany(
          { ip: clientIp },
          {
            $set: {
              sameIpCount,
              isDuplicateIp,
              redMark: isDuplicateIp,
            },
          }
        );
      } catch (ipErr) {
        console.warn('⚠️ [MongoDB] ip_tracking update error:', ipErr.message);
      }
    }

    if (isDuplicateIp) {
      console.warn(
        `🔴 [DUPLICATE IP ALERT] ${actionType.toUpperCase()} from ${clientIp} (${sameIpCount} leads) | LeadID: ${leadId}`
      );
    } else {
      console.log(
        `📥 [Lead Stored] ${actionType.toUpperCase()} | LeadID: ${leadId} | IP: ${clientIp || 'N/A'}`
      );
    }

    return res.status(201).json({
      success: true,
      savedToDatabase: true,
      leadId,
      Id: leadId,
      actionType,
      downloadBrochure: isBrochure,
      isDuplicateIp,
      redMark: isDuplicateIp,
      sameIpCount,
      message: 'Enquiry submitted successfully',
    });
  } catch (error) {
    console.error('❌ [Server/MongoDB Error] Failed to process enquiry:', error.message);
    return res.status(500).json({
      success: false,
      savedToDatabase: false,
      message: 'Unable to save enquiry. Please try again.',
    });
  }
});

// ==========================================
// 2. Status & DB Health Check
// ==========================================
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    database: isConnected ? 'connected' : 'disconnected',
    mongoUriConfigured: Boolean(MONGODB_URI && !MONGODB_URI.includes('<db_password>')),
    dbName: DB_NAME,
    timestamp: new Date(),
  });
});

// ==========================================
// 3. Protected Leads Endpoint (Admin Auth Required)
// ==========================================
app.get('/api/leads', requireAdminAuth, async (req, res) => {
  if (!isConnected || !db) {
    return res.status(503).json({
      success: false,
      message: 'Database is currently unavailable.',
    });
  }
  try {
    const rawLeads = await getAllLeadsFromMongo();
    const leads = annotateDuplicateIps(rawLeads).slice(0, 100);
    res.json({
      success: true,
      count: leads.length,
      source: 'mongodb_atlas',
      leads,
    });
  } catch (err) {
    console.error('❌ [MongoDB] Error fetching /api/leads:', err.message);
    res.status(500).json({ success: false, message: 'Failed to retrieve leads' });
  }
});

// ==========================================
// Admin Panel & Auth Endpoints
// ==========================================
app.get('/admin', (req, res) => {
  const distIndex = path.join(__dirname, '..', 'frontend', 'dist', 'index.html');
  if (fs.existsSync(distIndex)) {
    return res.sendFile(distIndex);
  }
  return res.status(404).json({ error: 'Frontend build not found' });
});

app.post('/api/admin/login', loginLimiter, (req, res) => {
  const { username, password } = req.body || {};

  if (!ADMIN_PASS) {
    console.error('❌ [Auth] ADMIN_PASS environment variable is not configured.');
    return res.status(500).json({
      success: false,
      message: 'Administrator authentication is not configured on the server.',
    });
  }

  const cleanUser = (username || '').toString().trim();
  const cleanPass = (password || '').toString();

  if (
    safeCompareStrings(cleanUser.toLowerCase(), ADMIN_USER.toLowerCase()) &&
    safeCompareStrings(cleanPass, ADMIN_PASS)
  ) {
    const token = signAdminToken({
      username: cleanUser,
      role: 'Administrator',
      iat: Date.now(),
      exp: Date.now() + 12 * 60 * 60 * 1000, // 12 hours
    });
    console.log(`🔐 [Auth] Administrator "${cleanUser}" signed in.`);
    return res.json({
      success: true,
      token,
      user: { username: cleanUser, role: 'Administrator' },
      message: 'Authentication successful',
    });
  }

  console.warn(`🔒 [Auth] Failed admin login attempt for user "${cleanUser || 'unknown'}".`);
  return res.status(401).json({
    success: false,
    message: 'Invalid username or password',
  });
});

app.get('/api/admin/stats', requireAdminAuth, async (req, res) => {
  if (!isConnected || !db) {
    return res.status(503).json({
      success: false,
      message: 'Database is currently unavailable.',
    });
  }
  try {
    const leads = annotateDuplicateIps(await getAllLeadsFromMongo());
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    res.json({
      success: true,
      total: leads.length,
      brochures: leads.filter((l) => l.downloadBrochure || l.actionType === 'brochure').length,
      enquiries: leads.filter((l) => !l.downloadBrochure && l.actionType !== 'brochure').length,
      today: leads.filter((l) => new Date(l.createdAt) >= todayStart).length,
      sameIpLeads: leads.filter((l) => l.isDuplicateIp).length,
      dbStatus: 'Connected (MongoDB Atlas)',
      dbConnected: true,
    });
  } catch (err) {
    console.error('❌ [MongoDB] Error fetching /api/admin/stats:', err.message);
    res.status(500).json({ success: false, message: 'Failed to load dashboard stats' });
  }
});

app.get('/api/admin/leads', requireAdminAuth, async (req, res) => {
  if (!isConnected || !db) {
    return res.status(503).json({
      success: false,
      message: 'Database is currently unavailable.',
    });
  }
  try {
    let leads = annotateDuplicateIps(await getAllLeadsFromMongo());
    const { search, filter, status } = req.query;

    if (search) {
      const q = search.toLowerCase().trim();
      leads = leads.filter(
        (l) =>
          (l.name && l.name.toLowerCase().includes(q)) ||
          (l.email && l.email.toLowerCase().includes(q)) ||
          (l.phone && l.phone.toLowerCase().includes(q)) ||
          (l.ip && l.ip.toLowerCase().includes(q)) ||
          (l._id && l._id.toLowerCase().includes(q)) ||
          (l.notes && l.notes.toLowerCase().includes(q))
      );
    }

    if (filter === 'brochure') {
      leads = leads.filter((l) => l.downloadBrochure || l.actionType === 'brochure');
    } else if (filter === 'enquiry') {
      leads = leads.filter((l) => !l.downloadBrochure && l.actionType !== 'brochure');
    } else if (filter === 'today') {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      leads = leads.filter((l) => new Date(l.createdAt) >= todayStart);
    } else if (filter === 'same_ip' || filter === 'sameip') {
      leads = leads.filter((l) => l.isDuplicateIp);
    }

    if (status && status !== 'all') {
      leads = leads.filter((l) => (l.status || 'New').toLowerCase() === status.toLowerCase());
    }

    res.json({
      success: true,
      count: leads.length,
      source: 'mongodb_atlas',
      leads,
    });
  } catch (err) {
    console.error('❌ [MongoDB] Error fetching /api/admin/leads:', err.message);
    res.status(500).json({ success: false, message: 'Failed to retrieve leads' });
  }
});

app.get('/api/admin/leads/:id', requireAdminAuth, async (req, res) => {
  if (!isConnected || !db) {
    return res.status(503).json({
      success: false,
      message: 'Database is currently unavailable.',
    });
  }
  try {
    const lead = await db.collection('leads').findOne({ _id: req.params.id });
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }
    res.json({ success: true, lead });
  } catch (err) {
    console.error('❌ [MongoDB] Error fetching lead detail:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch lead' });
  }
});

app.patch('/api/admin/leads/:id', requireAdminAuth, async (req, res) => {
  if (!isConnected || !db) {
    return res.status(503).json({
      success: false,
      message: 'Database is currently unavailable.',
    });
  }
  try {
    const { id } = req.params;
    const { status, notes } = req.body || {};
    const updates = { updatedAt: new Date() };
    const ALLOWED_STATUSES = new Set([
      'New',
      'Contacted',
      'Site Visit Scheduled',
      'Negotiation',
      'Closed',
      'Invalid',
    ]);
    if (status !== undefined) {
      const cleanStatus = String(status).trim();
      if (!ALLOWED_STATUSES.has(cleanStatus)) {
        return res.status(400).json({ success: false, message: 'Invalid lead status.' });
      }
      updates.status = cleanStatus;
    }
    if (notes !== undefined) {
      updates.notes = String(notes).slice(0, 2000);
    }

    const result = await db
      .collection('leads')
      .findOneAndUpdate({ _id: id }, { $set: updates }, { returnDocument: 'after' });

    if (!result) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    res.json({
      success: true,
      message: 'Lead updated successfully',
      lead: result,
    });
  } catch (err) {
    console.error('❌ [MongoDB] Error updating lead:', err.message);
    res.status(500).json({ success: false, message: 'Failed to update lead' });
  }
});

app.delete('/api/admin/leads/:id', requireAdminAuth, async (req, res) => {
  if (!isConnected || !db) {
    return res.status(503).json({
      success: false,
      message: 'Database is currently unavailable.',
    });
  }
  try {
    const { id } = req.params;
    const result = await db.collection('leads').deleteOne({ _id: id });
    if (!result || result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    res.json({
      success: true,
      message: 'Lead deleted successfully',
    });
  } catch (err) {
    console.error('❌ [MongoDB] Error deleting lead:', err.message);
    res.status(500).json({ success: false, message: 'Failed to delete lead' });
  }
});

app.get('/api/admin/export', requireAdminAuth, async (req, res) => {
  if (!isConnected || !db) {
    return res.status(503).json({
      success: false,
      message: 'Database is currently unavailable.',
    });
  }
  try {
    const leads = annotateDuplicateIps(await getAllLeadsFromMongo());

    const headers = [
      'Lead #',
      'Lead ID',
      'Same IP Red Mark',
      'IP Address',
      'Date & Time',
      'Action Type',
      'Brochure Downloaded',
      'Name',
      'Email',
      'Phone',
      'Country',
      'WhatsApp Consent',
      'Campaign',
      'Source Article',
      'Source Slug',
      'Placement',
      'Preferred Config',
      'Buying Timeline',
      'Preferred Location',
      'Consent Timestamp',
      'Status',
      'Notes',
    ];

    const escapeCsv = (val) => {
      if (val === null || val === undefined) return '""';
      let str = String(val);
      // Neutralize Excel/Sheets formula injection characters
      if (/^[=+\-@\t\r]/.test(str)) {
        str = `'${str}`;
      }
      return `"${str.replace(/"/g, '""')}"`;
    };

    const rows = leads.map((l, idx) => [
      escapeCsv(`#${idx + 1}`),
      escapeCsv(l._id),
      escapeCsv(l.isDuplicateIp ? `RED MARK (${l.sameIpCount} from same IP)` : 'Normal'),
      escapeCsv(l.ip || ''),
      escapeCsv(new Date(l.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })),
      escapeCsv(l.actionType || 'enquiry'),
      escapeCsv(l.downloadBrochure ? 'Yes' : 'No'),
      escapeCsv(l.name),
      escapeCsv(l.email || ''),
      escapeCsv(l.phone),
      escapeCsv(l.country),
      escapeCsv(l.whatsappConsent ? 'Yes' : 'No'),
      escapeCsv(l.campaignName || ''),
      escapeCsv(l.sourceArticleTitle || ''),
      escapeCsv(l.sourceArticleSlug || ''),
      escapeCsv(l.formPlacement || ''),
      escapeCsv(l.preferredConfiguration || ''),
      escapeCsv(l.buyingTimeline || ''),
      escapeCsv(l.preferredLocation || ''),
      escapeCsv(l.consentTimestamp ? new Date(l.consentTimestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : ''),
      escapeCsv(l.status || 'New'),
      escapeCsv(l.notes || ''),
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const filename = `godrej_blue_leads_${new Date().toISOString().slice(0, 10)}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvContent);
  } catch (err) {
    console.error('❌ [MongoDB] Error generating CSV export:', err.message);
    res.status(500).json({ success: false, message: 'Error generating export' });
  }
});

// ==========================================
// Simple Visitor Tracker (Admin Dashboard)
// ==========================================
const IGNORED_IPS = new Set(
  (process.env.IGNORED_IPS || process.env.VISITOR_EXCLUDE_IPS || '')
    .split(',')
    .map((s) => s.trim().replace(/^::ffff:/, ''))
    .filter(Boolean)
);
const BOT_UA_REGEX =
  /bot|crawl|spider|slurp|mediapartners|bingpreview|facebookexternalhit|whatsapp|telegrambot|lighthouse|headlesschrome|curl|wget|python-requests|postman|uptimerobot|pingdom/i;
const STATIC_EXT_REGEX =
  /\.(js|css|png|jpg|jpeg|gif|webp|svg|ico|woff2?|ttf|eot|pdf|json|xml|txt|map)$/i;

function extractRealIp(req) {
  const cfIp = (req.headers['cf-connecting-ip'] || '').toString().trim();
  const realIp = (req.headers['x-real-ip'] || '').toString().trim();
  const forwarded = (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim();
  const raw = cfIp || realIp || forwarded || req.socket?.remoteAddress || '';
  return raw.replace(/^::ffff:/, '').trim();
}

function formatIST(dateObj) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
    .format(dateObj)
    .replace(' ', 'T') + '+05:30';
}

function getTodayISTStart() {
  const istDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  return new Date(`${istDate}T00:00:00.000+05:30`);
}

function buildDateMatch(startDate, endDate) {
  if (!startDate && !endDate) return {};
  const range = {};
  if (startDate) {
    const s = new Date(`${startDate}T00:00:00.000+05:30`);
    if (!Number.isNaN(s.getTime())) range.$gte = s;
  }
  if (endDate) {
    const e = new Date(`${endDate}T23:59:59.999+05:30`);
    if (!Number.isNaN(e.getTime())) range.$lte = e;
  }
  return Object.keys(range).length > 0 ? { timestamp: range } : {};
}

app.post('/api/analytics/pageview', pageviewLimiter, async (req, res) => {
  try {
    const ua = (req.headers['user-agent'] || '').toString().trim();
    if (!ua || BOT_UA_REGEX.test(ua)) {
      return res.status(200).json({ ok: true, tracked: false, reason: 'bot_excluded' });
    }

    const ip = extractRealIp(req);
    if (ip && IGNORED_IPS.has(ip)) {
      return res.status(200).json({ ok: true, tracked: false, reason: 'ip_ignored' });
    }

    const body = req.body || {};
    const page = String(body.page || '/').split('?')[0].slice(0, 240);
    if (
      page.startsWith('/admin') ||
      page.startsWith('/api') ||
      STATIC_EXT_REGEX.test(page)
    ) {
      return res.status(200).json({ ok: true, tracked: false, reason: 'path_ignored' });
    }

    if (!isConnected || !db) {
      return res.status(200).json({ ok: true, tracked: false, reason: 'db_unavailable' });
    }

    const now = new Date();
    const rawRef = String(body.referrer || '').trim();
    const referrer = rawRef ? rawRef.slice(0, 300) : 'Direct';

    await db.collection('page_views').insertOne({
      timestamp: now,
      timestampIST: formatIST(now),
      page,
      referrer,
      ip: ip || 'unknown',
      userAgent: ua.slice(0, 300),
    });

    return res.status(201).json({ ok: true, tracked: true });
  } catch (err) {
    console.warn('⚠️ [Analytics] Pageview log error:', err.message);
    return res.status(200).json({ ok: true, tracked: false });
  }
});

app.get('/api/admin/visitors', requireAdminAuth, async (req, res) => {
  if (!isConnected || !db) {
    return res.status(503).json({
      success: false,
      message: 'Database is currently unavailable.',
    });
  }
  try {
    const { startDate, endDate } = req.query;
    const match = buildDateMatch(startDate, endDate);
    const col = db.collection('page_views');

    const todayStart = getTodayISTStart();
    const sevenDaysAgo = new Date(todayStart.getTime() - 6 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(todayStart.getTime() - 29 * 24 * 60 * 60 * 1000);

    const [
      totalVisits,
      uniqueIpList,
      visitsToday,
      visits7Days,
      visits30Days,
      groupedVisitors,
      topPages,
      topReferrers,
    ] = await Promise.all([
      col.countDocuments(match),
      col.distinct('ip', match),
      col.countDocuments({ timestamp: { $gte: todayStart } }),
      col.countDocuments({ timestamp: { $gte: sevenDaysAgo } }),
      col.countDocuments({ timestamp: { $gte: thirtyDaysAgo } }),
      col
        .aggregate([
          { $match: match },
          { $sort: { timestamp: -1 } },
          {
            $group: {
              _id: '$ip',
              visitCount: { $sum: 1 },
              firstVisit: { $min: '$timestamp' },
              lastVisit: { $max: '$timestamp' },
              pages: { $addToSet: '$page' },
            },
          },
          { $sort: { lastVisit: -1 } },
          { $limit: 500 },
        ])
        .toArray(),
      col
        .aggregate([
          { $match: match },
          { $group: { _id: '$page', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 10 },
        ])
        .toArray(),
      col
        .aggregate([
          { $match: match },
          { $group: { _id: '$referrer', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 10 },
        ])
        .toArray(),
    ]);

    res.json({
      success: true,
      retentionDays: 60,
      summary: {
        totalVisits,
        uniqueIps: uniqueIpList.length,
        visitsToday,
        visits7Days,
        visits30Days,
      },
      visitors: groupedVisitors.map((v) => ({
        ip: v._id,
        visitCount: v.visitCount,
        firstVisit: v.firstVisit,
        lastVisit: v.lastVisit,
        pages: (v.pages || []).sort(),
      })),
      topPages: topPages.map((p) => ({ page: p._id, count: p.count })),
      topReferrers: topReferrers.map((r) => ({ referrer: r._id, count: r.count })),
    });
  } catch (err) {
    console.error('❌ [Analytics] Error fetching /api/admin/visitors:', err.message);
    res.status(500).json({ success: false, message: 'Failed to load visitor analytics' });
  }
});

app.get('/api/admin/visitors/export', requireAdminAuth, async (req, res) => {
  if (!isConnected || !db) {
    return res.status(503).json({
      success: false,
      message: 'Database is currently unavailable.',
    });
  }
  try {
    const { startDate, endDate } = req.query;
    const match = buildDateMatch(startDate, endDate);
    const docs = await db
      .collection('page_views')
      .find(match)
      .sort({ timestamp: -1 })
      .limit(5000)
      .toArray();

    const escapeCsv = (val) => {
      if (val === null || val === undefined) return '""';
      let str = String(val);
      if (/^[=+\-@\t\r]/.test(str)) {
        str = `'${str}`;
      }
      return `"${str.replace(/"/g, '""')}"`;
    };
    const headers = ['Timestamp (IST)', 'IP Address', 'Page URL', 'Referrer', 'User Agent'];
    const rows = docs.map((d) => [
      escapeCsv(d.timestampIST || formatIST(new Date(d.timestamp))),
      escapeCsv(d.ip),
      escapeCsv(d.page),
      escapeCsv(d.referrer),
      escapeCsv(d.userAgent),
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const filename = `godrej_blue_visitors_${new Date().toISOString().slice(0, 10)}.csv`;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  } catch (err) {
    console.error('❌ [Analytics] Error exporting visitors CSV:', err.message);
    res.status(500).json({ success: false, message: 'Failed to export CSV' });
  }
});

// ==========================================
// Blog & SEO Scheduler Helpers + Endpoints
// ==========================================
const SITE_BASE_URL = 'https://godrejblue.co';
const DEFAULT_BLOG_OG_IMAGE = `${SITE_BASE_URL}/assets/blue_image/godrej-blue-banner02.webp`;

function getTodayIST() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function slugifyBlog(input) {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 96);
}

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function extractFaqsFromMarkdown(md) {
  const faqMatch = String(md || '').match(/##\s+Frequently Asked Questions([\s\S]*)$/i);
  if (!faqMatch) return [];
  const faqSection = faqMatch[1];
  const faqs = [];
  const regex = /\*\*([^*?\n]+\??)\*\*\s*\r?\n([^\n#][^\r\n]*(?:\r?\n(?!\*\*)[^\n#][^\r\n]*)*)/g;
  let m;
  while ((m = regex.exec(faqSection)) !== null) {
    const q = m[1].trim();
    const a = m[2].replace(/\s+/g, ' ').trim();
    if (q && a) faqs.push({ question: q, answer: a });
  }
  return faqs;
}

async function renderBlogMarkdown(md) {
  const { marked } = await import('marked');
  marked.setOptions({ gfm: true, breaks: false });
  const cleaned = String(md || '').replace(/^\s*#\s+[^\r\n]+\r?\n+/, '');
  let html = marked.parse(cleaned);
  html = html
    .replace(
      /<table>/g,
      '<div class="table-responsive my-3"><table class="table table-bordered table-striped table-sm align-middle mb-0">'
    )
    .replace(/<\/table>/g, '</table></div>')
    .replace(
      /<blockquote>/g,
      '<blockquote class="blockquote border-start border-4 border-primary ps-3 py-1 bg-light rounded-end small">'
    );

  const plainText = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const wordCount = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;
  const readTime = `${Math.max(1, Math.round(wordCount / 200))} min read`;
  const faqs = extractFaqsFromMarkdown(md);
  return { contentHtml: html, wordCount, readTime, faqs };
}

function buildBlogPostJsonLd(post, canonicalUrl) {
  const graph = [
    {
      '@type': 'BlogPosting',
      '@id': `${canonicalUrl}#article`,
      headline: post.meta_title || post.title,
      description: post.meta_description || post.summary || '',
      datePublished: post.publish_date || post.date,
      dateModified: post.lastmod || post.publish_date || post.date,
      wordCount: post.wordCount || undefined,
      articleSection: post.category || 'Real Estate Guide',
      keywords: [post.primary_keyword, ...(post.secondary_keywords || [])]
        .filter(Boolean)
        .join(', '),
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
      author: {
        '@type': 'Organization',
        name: 'Godrej Blue Kolkata Advisory (Authorized Channel Partner)',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Godrej Blue Kolkata Advisory',
        logo: { '@type': 'ImageObject', url: DEFAULT_BLOG_OG_IMAGE },
      },
      image: DEFAULT_BLOG_OG_IMAGE,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_BASE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_BASE_URL}/blog` },
        { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
      ],
    },
  ];

  if (Array.isArray(post.faqs) && post.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: post.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

function setMetaInHtml(html, attrName, attrVal, content) {
  const regex = new RegExp(`<meta\\s+${attrName}="${attrVal}"\\s+content="[^"]*"\\s*\\/?>`, 'i');
  const tag = `<meta ${attrName}="${attrVal}" content="${escapeHtmlAttr(content)}" />`;
  if (regex.test(html)) return html.replace(regex, tag);
  return html.replace('</head>', `  ${tag}\n</head>`);
}

function renderBlogSsrHtml(templateHtml, post) {
  const canonical = `${SITE_BASE_URL}/blog/${post.slug}`;
  const title = post.meta_title || post.title;
  const description = post.meta_description || post.summary || '';
  const jsonLd = buildBlogPostJsonLd(post, canonical);

  const ssrBody = `
    <div class="container py-5" style="max-width: 860px;">
      <nav aria-label="breadcrumb" class="mb-3 small">
        <a href="/">Home</a> / <a href="/blog">Blog</a> / <span>${escapeHtmlAttr(post.title)}</span>
      </nav>
      <article>
        <div class="mb-2 small text-secondary">
          <span>${escapeHtmlAttr(post.category || 'Buyer Guide')}</span> &bull;
          <span>Published: ${escapeHtmlAttr(post.publish_date || post.date)}</span> &bull;
          <span>${escapeHtmlAttr(post.readTime || '4 min read')}</span>
        </div>
        <h1 class="h2 fw-bold mb-4">${escapeHtmlAttr(post.title)}</h1>
        <div class="blog-article-body article-prose prose-limit">${post.contentHtml || ''}</div>
        <p class="small text-muted mt-4">WBRERA Registration: WBRERA/P/KOL/2024/002211 (rera.wb.gov.in)</p>
      </article>
    </div>`;

  let html = templateHtml.replace('<div id="root"></div>', `<div id="root">${ssrBody}</div>`);
  html = html.replace(
    '<!-- ROUTE_JSON_LD -->',
    `<script id="route-jsonld" type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
  );
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(title)}</title>`);
  html = setMetaInHtml(html, 'name', 'description', description);
  html = setMetaInHtml(html, 'name', 'robots', 'index, follow');
  html = setMetaInHtml(html, 'property', 'og:title', title);
  html = setMetaInHtml(html, 'property', 'og:description', description);
  html = setMetaInHtml(html, 'property', 'og:type', 'article');
  html = setMetaInHtml(html, 'property', 'og:url', canonical);
  html = setMetaInHtml(html, 'name', 'twitter:title', title);
  html = setMetaInHtml(html, 'name', 'twitter:description', description);

  if (/<link\s+rel="canonical"/i.test(html)) {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeHtmlAttr(canonical)}" />`
    );
  } else {
    html = html.replace('</head>', `  <link rel="canonical" href="${escapeHtmlAttr(canonical)}" />\n</head>`);
  }

  const safePostJson = JSON.stringify(post).replace(/</g, '\\u003c');
  html = html.replace(
    '</body>',
    `  <script id="__BLOG_POST_DATA__" type="application/json">${safePostJson}</script>\n</body>`
  );
  return html;
}

app.get('/api/blogs', async (req, res) => {
  if (!isConnected || !db) return res.json({ success: true, blogs: [] });
  try {
    const todayIST = getTodayIST();
    const docs = await db
      .collection('blogs')
      .find({ status: { $ne: 'draft' }, publish_date: { $lte: todayIST } })
      .sort({ publish_date: -1, createdAt: -1 })
      .project({ contentHtml: 0, contentMarkdown: 0 })
      .toArray();
    res.json({ success: true, blogs: docs });
  } catch (err) {
    console.error('❌ [Blogs] Error listing public blogs:', err.message);
    res.json({ success: true, blogs: [] });
  }
});

app.get('/api/blogs/:slug', async (req, res) => {
  if (!isConnected || !db) {
    return res.status(404).json({ success: false, message: 'Not found' });
  }
  try {
    const slug = slugifyBlog(req.params.slug);
    const todayIST = getTodayIST();
    const post = await db.collection('blogs').findOne({
      slug,
      status: { $ne: 'draft' },
      publish_date: { $lte: todayIST },
    });
    if (!post) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, blog: post });
  } catch (err) {
    console.error('❌ [Blogs] Error fetching blog:', err.message);
    res.status(500).json({ success: false, message: 'Failed to load blog' });
  }
});

app.get('/api/admin/blogs', requireAdminAuth, async (req, res) => {
  if (!isConnected || !db) {
    return res.status(503).json({ success: false, message: 'Database unavailable.' });
  }
  try {
    const todayIST = getTodayIST();
    const docs = await db
      .collection('blogs')
      .find({})
      .sort({ publish_date: -1, createdAt: -1 })
      .toArray();
    const enriched = docs.map((d) => ({
      ...d,
      liveState:
        d.status === 'draft'
          ? 'draft'
          : d.publish_date && d.publish_date <= todayIST
          ? 'published'
          : 'scheduled',
    }));
    res.json({ success: true, todayIST, blogs: enriched });
  } catch (err) {
    console.error('❌ [Blogs] Error listing admin blogs:', err.message);
    res.status(500).json({ success: false, message: 'Failed to load blogs' });
  }
});

app.post('/api/admin/blogs', requireAdminAuth, async (req, res) => {
  if (!isConnected || !db) {
    return res.status(503).json({ success: false, message: 'Database unavailable.' });
  }
  try {
    const body = req.body || {};
    const title = String(body.title || '').trim();
    const contentMarkdown = String(body.contentMarkdown || '').trim();
    if (!title || !contentMarkdown) {
      return res.status(400).json({ success: false, message: 'Title and article content are required.' });
    }

    const slug = slugifyBlog(body.slug || title);
    if (!slug) {
      return res.status(400).json({ success: false, message: 'A valid URL slug is required.' });
    }

    const existing = await db.collection('blogs').findOne({ slug });
    if (existing) {
      return res.status(409).json({ success: false, message: `Slug "${slug}" already exists.` });
    }

    const todayIST = getTodayIST();
    const publishDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body.publish_date || '').trim())
      ? String(body.publish_date).trim()
      : todayIST;
    const status = body.status === 'draft' ? 'draft' : 'scheduled';
    const metaTitle = String(body.meta_title || title).trim().slice(0, 70);
    const metaDesc = String(body.meta_description || '').trim().slice(0, 165);
    const category = String(body.category || 'Buyer Guide').trim();
    const tag = String(body.tag || '').trim();
    const primaryKeyword = String(body.primary_keyword || '').trim();
    const secondaryKeywords = Array.isArray(body.secondary_keywords)
      ? body.secondary_keywords.map((s) => String(s).trim()).filter(Boolean)
      : String(body.secondary_keywords || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const { contentHtml, wordCount, readTime, faqs } = await renderBlogMarkdown(contentMarkdown);
    const now = new Date();
    const doc = {
      _id: 'BLOG_' + Date.now() + '_' + crypto.randomInt(100, 999),
      slug,
      title,
      meta_title: metaTitle,
      meta_description: metaDesc,
      summary: metaDesc,
      category,
      tag: tag || undefined,
      primary_keyword: primaryKeyword,
      secondary_keywords: secondaryKeywords,
      publish_date: publishDate,
      date: publishDate,
      lastmod: todayIST,
      status,
      contentMarkdown,
      contentHtml,
      wordCount,
      readTime,
      faqs,
      createdAt: now,
      updatedAt: now,
    };

    await db.collection('blogs').insertOne(doc);
    res.status(201).json({ success: true, blog: doc });
  } catch (err) {
    console.error('❌ [Blogs] Error creating blog:', err.message);
    res.status(500).json({ success: false, message: 'Failed to create blog post' });
  }
});

app.patch('/api/admin/blogs/:id', requireAdminAuth, async (req, res) => {
  if (!isConnected || !db) {
    return res.status(503).json({ success: false, message: 'Database unavailable.' });
  }
  try {
    const { id } = req.params;
    const existing = await db.collection('blogs').findOne({ _id: id });
    if (!existing) return res.status(404).json({ success: false, message: 'Blog not found' });

    const body = req.body || {};
    const title = body.title !== undefined ? String(body.title).trim() : existing.title;
    const contentMarkdown =
      body.contentMarkdown !== undefined ? String(body.contentMarkdown).trim() : existing.contentMarkdown;
    const slug = body.slug !== undefined ? slugifyBlog(body.slug) : existing.slug;
    if (!title || !contentMarkdown || !slug) {
      return res.status(400).json({ success: false, message: 'Title, slug, and content are required.' });
    }

    if (slug !== existing.slug) {
      const conflict = await db.collection('blogs').findOne({ slug, _id: { $ne: id } });
      if (conflict) return res.status(409).json({ success: false, message: `Slug "${slug}" already exists.` });
    }

    const todayIST = getTodayIST();
    const publishDate =
      body.publish_date && /^\d{4}-\d{2}-\d{2}$/.test(String(body.publish_date).trim())
        ? String(body.publish_date).trim()
        : existing.publish_date;
    const status = body.status !== undefined ? (body.status === 'draft' ? 'draft' : 'scheduled') : existing.status;
    const metaTitle =
      body.meta_title !== undefined ? String(body.meta_title).trim().slice(0, 70) : existing.meta_title;
    const metaDesc =
      body.meta_description !== undefined
        ? String(body.meta_description).trim().slice(0, 165)
        : existing.meta_description;
    const secondaryKeywords =
      body.secondary_keywords !== undefined
        ? Array.isArray(body.secondary_keywords)
          ? body.secondary_keywords.map((s) => String(s).trim()).filter(Boolean)
          : String(body.secondary_keywords || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
        : existing.secondary_keywords || [];

    const { contentHtml, wordCount, readTime, faqs } = await renderBlogMarkdown(contentMarkdown);
    const updates = {
      title,
      slug,
      meta_title: metaTitle,
      meta_description: metaDesc,
      summary: metaDesc,
      category: body.category !== undefined ? String(body.category).trim() : existing.category,
      tag: body.tag !== undefined ? String(body.tag).trim() : existing.tag,
      primary_keyword:
        body.primary_keyword !== undefined ? String(body.primary_keyword).trim() : existing.primary_keyword,
      secondary_keywords: secondaryKeywords,
      publish_date: publishDate,
      date: publishDate,
      lastmod: todayIST,
      status,
      contentMarkdown,
      contentHtml,
      wordCount,
      readTime,
      faqs,
      updatedAt: new Date(),
    };

    const updated = await db
      .collection('blogs')
      .findOneAndUpdate({ _id: id }, { $set: updates }, { returnDocument: 'after' });
    res.json({ success: true, blog: updated });
  } catch (err) {
    console.error('❌ [Blogs] Error updating blog:', err.message);
    res.status(500).json({ success: false, message: 'Failed to update blog post' });
  }
});

app.delete('/api/admin/blogs/:id', requireAdminAuth, async (req, res) => {
  if (!isConnected || !db) {
    return res.status(503).json({ success: false, message: 'Database unavailable.' });
  }
  try {
    const result = await db.collection('blogs').deleteOne({ _id: req.params.id });
    if (!result || result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }
    res.json({ success: true, message: 'Blog deleted' });
  } catch (err) {
    console.error('❌ [Blogs] Error deleting blog:', err.message);
    res.status(500).json({ success: false, message: 'Failed to delete blog post' });
  }
});

// ==========================================
// Frontend Static Serving (when built)
// ==========================================
const FRONTEND_DIST = path.join(__dirname, '..', 'frontend', 'dist');
const RETIRED_SLUGS_PATH = path.join(__dirname, '..', 'frontend', 'src', 'data', 'retiredBlogSlugs.json');
const REDIRECT_MAP_PATH = path.join(__dirname, '..', 'frontend', 'src', 'data', 'redirects-301-map.json');
let RETIRED_BLOG_SLUGS = new Set();
let REDIRECT_MAP = {};
try {
  if (fs.existsSync(RETIRED_SLUGS_PATH)) {
    RETIRED_BLOG_SLUGS = new Set(JSON.parse(fs.readFileSync(RETIRED_SLUGS_PATH, 'utf8')));
  }
} catch {
  RETIRED_BLOG_SLUGS = new Set();
}
try {
  if (fs.existsSync(REDIRECT_MAP_PATH)) {
    REDIRECT_MAP = JSON.parse(fs.readFileSync(REDIRECT_MAP_PATH, 'utf8'));
  }
} catch {
  REDIRECT_MAP = {};
}

const VALID_SPA_ROUTES = new Set([
  '/', '/3-bhk', '/4-bhk', '/floor-plans', '/price-and-payment-plan',
  '/amenities', '/location', '/rera', '/faq', '/blog', '/godrej-blue',
  '/contact', '/privacy-policy', '/thank-you', '/thankyou', '/admin',
]);

if (fs.existsSync(FRONTEND_DIST)) {
  // 301-redirect legacy thin blog/cluster URLs to their consolidated flagship pillars
  app.use((req, res, next) => {
    const cleanPath = req.path.replace(/\/+$/, '') || '/';
    const target = REDIRECT_MAP[req.path] || REDIRECT_MAP[cleanPath];
    if (target && target !== req.path) {
      return res.redirect(301, target);
    }
    next();
  });

  app.use(
    express.static(FRONTEND_DIST, {
      redirect: false,
      setHeaders: (res, filePath) => {
        if (/\.(html|json|xml)$/i.test(filePath)) {
          res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');
        } else if (/\.(js|css|webp|png|jpg|jpeg|svg|woff2?)$/i.test(filePath)) {
          res.setHeader('Cache-Control', 'public, max-age=2592000, immutable');
        }
      },
    })
  );

  // Dynamic sitemap.xml combining pre-rendered routes + published MongoDB blogs
  app.get('/sitemap.xml', async (req, res) => {
    const staticSitemapPath = path.join(FRONTEND_DIST, 'sitemap.xml');
    let xml = fs.existsSync(staticSitemapPath)
      ? fs.readFileSync(staticSitemapPath, 'utf8')
      : '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>\n';

    if (isConnected && db) {
      try {
        const todayIST = getTodayIST();
        const dbBlogs = await db
          .collection('blogs')
          .find({ status: { $ne: 'draft' }, publish_date: { $lte: todayIST } })
          .project({ slug: 1, lastmod: 1, publish_date: 1 })
          .toArray();
        const extraEntries = dbBlogs
          .filter((b) => b.slug && !xml.includes(`/blog/${b.slug}<`))
          .map(
            (b) =>
              `  <url>\n    <loc>${SITE_BASE_URL}/blog/${escapeHtmlAttr(b.slug)}</loc>\n    <lastmod>${escapeHtmlAttr(
                b.lastmod || b.publish_date || todayIST
              )}</lastmod>\n    <priority>0.7</priority>\n  </url>`
          );
        if (extraEntries.length > 0) {
          xml = xml.replace('</urlset>', `${extraEntries.join('\n')}\n</urlset>`);
        }
      } catch {
        // Fallback to static sitemap
      }
    }

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');
    return res.send(xml);
  });

  // Redirect retired thin blog doorway URLs to /blog; serve valid posts (static or MongoDB SSR) or HTTP 404
  app.get('/blog/:slug', async (req, res) => {
    const slug = String(req.params.slug || '').replace(/[^a-zA-Z0-9_-]/g, '');
    const postHtml = path.join(FRONTEND_DIST, 'blog', slug, 'index.html');
    if (slug && fs.existsSync(postHtml)) {
      res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');
      return res.sendFile(postHtml);
    }

    if (slug && isConnected && db) {
      try {
        const todayIST = getTodayIST();
        const dbPost = await db.collection('blogs').findOne({
          slug,
          status: { $ne: 'draft' },
          publish_date: { $lte: todayIST },
        });
        if (dbPost) {
          const templatePath = path.join(FRONTEND_DIST, 'index.html');
          if (fs.existsSync(templatePath)) {
            const templateHtml = fs.readFileSync(templatePath, 'utf8');
            const ssrHtml = renderBlogSsrHtml(templateHtml, dbPost);
            res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');
            return res.send(ssrHtml);
          }
        }
      } catch (err) {
        console.error('❌ [Blogs] SSR error for /blog/' + slug, err.message);
      }
    }

    if (RETIRED_BLOG_SLUGS.has(slug)) {
      return res.redirect(301, '/blog');
    }
    const notFound = path.join(FRONTEND_DIST, '404.html');
    return fs.existsSync(notFound) ? res.status(404).sendFile(notFound) : res.status(404).send('404 Not Found');
  });

  // Serve valid cluster pages or HTTP 404 (prevents soft 404s)
  app.get('/godrej-blue/:slug', (req, res) => {
    const slug = String(req.params.slug || '').replace(/[^a-zA-Z0-9_-]/g, '');
    const clusterHtml = path.join(FRONTEND_DIST, 'godrej-blue', slug, 'index.html');
    if (slug && fs.existsSync(clusterHtml)) {
      res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');
      return res.sendFile(clusterHtml);
    }
    const notFound = path.join(FRONTEND_DIST, '404.html');
    return fs.existsSync(notFound) ? res.status(404).sendFile(notFound) : res.status(404).send('404 Not Found');
  });

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    const normalizedPath = req.path !== '/' ? req.path.replace(/\/+$/, '') : '/';
    if (normalizedPath !== req.path) {
      return res.redirect(301, normalizedPath);
    }
    const routeHtml =
      normalizedPath === '/'
        ? path.join(FRONTEND_DIST, 'index.html')
        : path.join(FRONTEND_DIST, normalizedPath.slice(1), 'index.html');

    if (fs.existsSync(routeHtml)) {
      return res.sendFile(routeHtml);
    }
    if (VALID_SPA_ROUTES.has(normalizedPath)) {
      return res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
    }
    const notFound = path.join(FRONTEND_DIST, '404.html');
    return fs.existsSync(notFound) ? res.status(404).sendFile(notFound) : res.status(404).send('404 Not Found');
  });
} else {
  app.get('/', (req, res) => {
    res.json({
      status: 'online',
      service: 'godrej-blue-backend',
      enquiryEndpoint: '/api/enquiry',
      health: '/api/status',
    });
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Godrej Blue Web Server running on: http://localhost:${PORT}`);
  console.log(`🔐 Admin Panel (with Same-IP Red Mark): http://localhost:${PORT}/admin`);
  console.log(`📊 Leads API Endpoint: http://localhost:${PORT}/api/enquiry`);
  console.log(`🔍 Status Check: http://localhost:${PORT}/api/status\n`);
});
