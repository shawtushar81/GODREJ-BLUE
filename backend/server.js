const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { MongoClient } = require('mongodb');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;
const DB_NAME = process.env.DB_NAME || 'godrej_blue';
const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://shawtushar81_db_user:<db_password>@cluster0.kec0k0p.mongodb.net/?compressors=zlib';
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || '';

const ALLOWED_ORIGINS = [
  'https://godrejblue.co',
  'http://godrejblue.co',
  'https://www.godrejblue.co',
  'http://www.godrejblue.co',
  'https://godrej-blue.onrender.com',
  'http://localhost:8080',
  'http://127.0.0.1:8080',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'api-key'],
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Local dev rewrite so PHP API paths (/api/submit.php, /api/login.php, /api/leads.php) also work on Node
app.use((req, res, next) => {
  if (req.path === '/api/submit.php') {
    req.url = '/api/enquiry';
  } else if (req.path === '/api/login.php') {
    req.url = '/api/admin/login';
  } else if (req.path === '/api/leads.php') {
    const action = req.query.action || 'leads';
    if (action === 'stats') {
      req.url = '/api/admin/stats';
    } else if (action === 'export') {
      req.url = '/api/admin/export';
    } else if (req.query.id) {
      req.url = `/api/admin/leads/${encodeURIComponent(req.query.id)}`;
    } else {
      const qs = req.url.includes('?') ? '?' + req.url.split('?')[1] : '';
      req.url = '/api/admin/leads' + qs;
    }
  }
  next();
});

const LEADS_BACKUP_FILE = path.join(__dirname, 'leads.json');

function getLocalLeads() {
  try {
    if (fs.existsSync(LEADS_BACKUP_FILE)) {
      const data = fs.readFileSync(LEADS_BACKUP_FILE, 'utf-8');
      return JSON.parse(data || '[]');
    }
  } catch (err) {
    console.error('Error reading local leads:', err.message);
  }
  return [];
}

function saveLocalBackup(lead) {
  try {
    const leads = getLocalLeads();
    leads.unshift(lead);
    fs.writeFileSync(LEADS_BACKUP_FILE, JSON.stringify(leads, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving local lead backup:', err.message);
  }
}

function updateLocalLead(id, updates) {
  try {
    const leads = getLocalLeads();
    const idx = leads.findIndex((l) => l._id === id);
    if (idx !== -1) {
      leads[idx] = { ...leads[idx], ...updates, updatedAt: new Date() };
      fs.writeFileSync(LEADS_BACKUP_FILE, JSON.stringify(leads, null, 2), 'utf-8');
      return leads[idx];
    }
  } catch (err) {
    console.error('Error updating local lead:', err.message);
  }
  return null;
}

function deleteLocalLead(id) {
  try {
    let leads = getLocalLeads();
    const initialLen = leads.length;
    leads = leads.filter((l) => l._id !== id);
    if (leads.length !== initialLen) {
      fs.writeFileSync(LEADS_BACKUP_FILE, JSON.stringify(leads, null, 2), 'utf-8');
      return true;
    }
  } catch (err) {
    console.error('Error deleting local lead:', err.message);
  }
  return false;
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

let dbClient = null;
let db = null;
let isConnected = false;

async function syncLocalLeadsToMongo() {
  try {
    if (!isConnected || !db || !fs.existsSync(LEADS_BACKUP_FILE)) return;
    const localLeads = getLocalLeads();
    if (localLeads.length === 0) return;

    const collection = db.collection('leads');
    for (const lead of localLeads) {
      await collection.updateOne({ _id: lead._id }, { $set: lead }, { upsert: true });
    }
    console.log(`🔄 [MongoDB] Synced ${localLeads.length} local leads to MongoDB Atlas.`);
  } catch (syncErr) {
    console.warn('⚠️ [MongoDB] Local leads sync error:', syncErr.message);
  }
}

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
  require('dotenv').config({ override: true });
  const rawUri = process.env.MONGODB_URI || MONGODB_URI;
  const currentUri = normalizeMongoUri(rawUri);

  if (!currentUri || currentUri.includes('<db_password>')) {
    console.log('\n========================================================================');
    console.log('⚠️  [MongoDB] "<db_password>" placeholder detected in .env.');
    console.log('👉 Replace "<db_password>" with your MongoDB Atlas password in .env');
    console.log('   to enable live Atlas storage. Local backup (leads.json) is active.');
    console.log('========================================================================\n');
    return;
  }

  try {
    console.log('⏳ [MongoDB] Connecting to MongoDB Atlas...');
    dbClient = new MongoClient(currentUri, { serverSelectionTimeoutMS: 8000 });
    await dbClient.connect();
    db = dbClient.db(DB_NAME);
    isConnected = true;
    console.log(`✅ [MongoDB] Connected to database: "${DB_NAME}"`);

    const leadsCollection = db.collection('leads');
    await leadsCollection.createIndex({ createdAt: -1 });
    await leadsCollection.createIndex({ email: 1 });
    await leadsCollection.createIndex({ ip: 1 });
    await leadsCollection.createIndex({ actionType: 1 });
    await leadsCollection.createIndex({ status: 1 });

    const ipCollection = db.collection('ip_tracking');
    await ipCollection.createIndex({ ip: 1 }, { unique: true });
    await ipCollection.createIndex({ isRedMarked: 1 });

    console.log('🗄️  [MongoDB] Database schema initialized: collections "leads" & "ip_tracking"');
    await syncLocalLeadsToMongo();
  } catch (err) {
    isConnected = false;
    console.error('❌ [MongoDB] Connection error:', err.message);
    console.log('ℹ️  Retrying in 30 seconds. Local backup is active.');
    setTimeout(connectToMongo, 30000);
  }
}

connectToMongo();

async function getAllLeads() {
  if (isConnected && db) {
    return await db.collection('leads').find().sort({ createdAt: -1 }).toArray();
  }
  return getLocalLeads();
}

// 1. Submit Enquiry / Brochure Download
app.post('/api/enquiry', async (req, res) => {
  try {
    const body = req.body || {};
    const fd = body.formData || {};

    const name = (
      body.name ||
      (fd.firstName ? `${fd.firstName} ${fd.lastName || ''}`.trim() : '') ||
      body.txt_firstname ||
      ''
    ).trim();
    const email = (body.email || fd.email || body.txt_email || '').trim();
    const rawMobile = (body.rawMobile || body.mobile || fd.phone || body.txt_mobile || '')
      .toString()
      .trim();
    const countryCode = (body.countryCode || fd.countryCode || body.txt_countrycode || '+91')
      .toString()
      .trim();
    const country = (body.country || fd.country || body.txt_country || 'India').trim();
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

    if (!name) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'Valid email is required' });
    }
    if (!rawMobile || rawMobile.length < 6) {
      return res.status(400).json({ success: false, message: 'Valid mobile number is required' });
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
      body.leadId ||
      'LEAD_' + Date.now() + '_' + Math.floor(1000 + Math.random() * 9000);

    const leadDoc = {
      _id: leadId,
      leadId,
      name,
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
      campaignId: body.addCode || body.Campaign_ID || fd.property?.addCode || '95458',
      projId: body.projCode || body.projid || fd.property?.projCode || 'a1lId000000TNMwIAO',
      gclid: body.gclid || fd.googleGCLID || '',
      utmTerm: body.utm_term || '',
      utmContent: body.utm_content || '',
      referrer: body.referrer_client || '',
      webUrl:
        body.websiteName ||
        body.WEB_URL ||
        fd.property?.url ||
        fd.landingPageURL ||
        req.headers.referer ||
        '',
      ip: clientIp,
      userAgent: req.headers['user-agent'] || '',
      status: 'New',
      notes: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    saveLocalBackup(leadDoc);

    let savedToMongo = false;
    if (isConnected && db) {
      try {
        await db.collection('leads').insertOne(leadDoc);
        savedToMongo = true;
      } catch (dbErr) {
        console.error('⚠️ [MongoDB] Insert error:', dbErr.message);
      }
    }

    const allLeads = await getAllLeads();
    const sameIpCount = clientIp
      ? allLeads.filter((l) => (l.ip || '').trim() === clientIp).length
      : 1;
    const isDuplicateIp = sameIpCount >= 2;

    if (isConnected && db && clientIp) {
      try {
        await db.collection('ip_tracking').updateOne(
          { ip: clientIp },
          {
            $set: {
              ip: clientIp,
              totalSubmissions: sameIpCount,
              isRedMarked: isDuplicateIp,
              lastSeenAt: new Date(),
            },
            $inc: {
              enquiryCount: isBrochure ? 0 : 1,
              brochureCount: isBrochure ? 1 : 0,
            },
            $addToSet: { leadIds: leadId },
          },
          { upsert: true }
        );

        await db.collection('leads').updateMany(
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
        `🔴 [DUPLICATE IP ALERT] ${actionType.toUpperCase()} from ${clientIp} (${sameIpCount} leads from same IP): ${name}`
      );
    } else {
      console.log(
        `📥 [Lead Captured] ${actionType.toUpperCase()}: ${name} (${leadDoc.phone}) | IP: ${clientIp || 'N/A'}`
      );
    }

    return res.status(200).json({
      success: true,
      Id: leadId,
      leadId,
      actionType,
      downloadBrochure: isBrochure,
      savedToDatabase: savedToMongo,
      isDuplicateIp,
      redMark: isDuplicateIp,
      sameIpCount,
      message: isBrochure ? 'Brochure request received' : 'Enquiry submitted successfully',
    });
  } catch (error) {
    console.error('Server error processing lead:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error processing enquiry',
    });
  }
});

// 2. Status & DB Health Check
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    database: isConnected ? 'connected' : 'local_backup_active',
    mongoUriConfigured: !MONGODB_URI.includes('<db_password>'),
    dbName: DB_NAME,
    timestamp: new Date(),
  });
});

// 3. Public/Summary Leads Endpoint
app.get('/api/leads', async (req, res) => {
  try {
    const rawLeads = await getAllLeads();
    const leads = annotateDuplicateIps(rawLeads).slice(0, 100);
    res.json({
      success: true,
      count: leads.length,
      source: isConnected ? 'mongodb_atlas' : 'local_backup',
      leads,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// Admin Panel Endpoints
// ==========================================
app.get('/admin', (req, res, next) => {
  const distIndex = path.join(__dirname, '..', 'frontend', 'dist', 'index.html');
  if (fs.existsSync(distIndex)) {
    return res.sendFile(distIndex);
  }
  return res.status(404).json({ error: 'Frontend build not found' });
});

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  if (
    ADMIN_PASS &&
    username === (process.env.ADMIN_USER || ADMIN_USER) &&
    password === ADMIN_PASS
  ) {
    const token = 'tok_' + Buffer.from(`${username}:${Date.now()}`).toString('base64');
    return res.json({
      success: true,
      token,
      user: { username, role: 'Administrator' },
      message: 'Authentication successful',
    });
  }
  return res.status(401).json({
    success: false,
    message: 'Invalid username or password',
  });
});

app.get('/api/admin/stats', async (req, res) => {
  try {
    const leads = annotateDuplicateIps(await getAllLeads());
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    res.json({
      success: true,
      total: leads.length,
      brochures: leads.filter((l) => l.downloadBrochure || l.actionType === 'brochure').length,
      enquiries: leads.filter((l) => !l.downloadBrochure && l.actionType !== 'brochure').length,
      today: leads.filter((l) => new Date(l.createdAt) >= todayStart).length,
      sameIpLeads: leads.filter((l) => l.isDuplicateIp).length,
      dbStatus: isConnected
        ? 'Connected (MongoDB Atlas)'
        : 'Local Backup Active (Set Atlas Password in .env)',
      dbConnected: isConnected,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/admin/leads', async (req, res) => {
  try {
    let leads = annotateDuplicateIps(await getAllLeads());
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
    } else if (filter === 'same_ip') {
      leads = leads.filter((l) => l.isDuplicateIp);
    }

    if (status && status !== 'all') {
      leads = leads.filter((l) => (l.status || 'New').toLowerCase() === status.toLowerCase());
    }

    res.json({
      success: true,
      count: leads.length,
      source: isConnected ? 'mongodb_atlas' : 'local_backup',
      leads,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.patch('/api/admin/leads/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const updates = { updatedAt: new Date() };
    if (status !== undefined) updates.status = status;
    if (notes !== undefined) updates.notes = notes;

    const updatedLead = updateLocalLead(id, updates);

    if (isConnected && db) {
      await db.collection('leads').updateOne({ _id: id }, { $set: updates });
    }

    res.json({
      success: true,
      message: 'Lead updated successfully',
      lead: updatedLead,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/admin/leads/:id', async (req, res) => {
  try {
    const { id } = req.params;
    deleteLocalLead(id);

    if (isConnected && db) {
      await db.collection('leads').deleteOne({ _id: id });
    }

    res.json({
      success: true,
      message: 'Lead deleted successfully',
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/admin/export', async (req, res) => {
  try {
    const leads = annotateDuplicateIps(await getAllLeads());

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
      escapeCsv(l.email),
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
    res.status(500).send('Error generating export: ' + err.message);
  }
});

const FRONTEND_DIST = path.join(__dirname, '..', 'frontend', 'dist');

if (fs.existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST));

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
