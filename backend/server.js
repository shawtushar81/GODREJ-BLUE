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
app.post('/api/enquiry', async (req, res) => {
  try {
    const body = req.body || {};
    const fd = body.formData || {};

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

    const forwardedIp = (req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    const clientIp = (
      body.userIPAddress ||
      fd.userIPAddress ||
      forwardedIp ||
      req.socket.remoteAddress ||
      ''
    ).trim();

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
      dpdpConsent: body.dpdpConsent === true,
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

app.post('/api/admin/login', (req, res) => {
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
    if (status !== undefined) updates.status = String(status);
    if (notes !== undefined) updates.notes = String(notes);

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
      'Status',
      'Notes',
    ];

    const escapeCsv = (str) => {
      if (str === null || str === undefined) return '""';
      return `"${String(str).replace(/"/g, '""')}"`;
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

app.post('/api/analytics/pageview', async (req, res) => {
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

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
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
// Frontend Static Serving (when built)
// ==========================================
const FRONTEND_DIST = path.join(__dirname, '..', 'frontend', 'dist');

if (fs.existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST));

  // Unpublished or unknown /blog/:slug must return HTTP 404
  app.get('/blog/:slug', (req, res) => {
    const slug = String(req.params.slug || '').replace(/[^a-zA-Z0-9_-]/g, '');
    const postHtml = path.join(FRONTEND_DIST, 'blog', slug, 'index.html');
    if (slug && fs.existsSync(postHtml)) {
      res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');
      return res.sendFile(postHtml);
    }
    const notFound = path.join(FRONTEND_DIST, '404.html');
    if (fs.existsSync(notFound)) {
      return res.status(404).sendFile(notFound);
    }
    return res.status(404).send('404 Not Found');
  });

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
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
