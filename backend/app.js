const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

// Scan fields the API is allowed to return
const FIELDS = [
  'A_Records', 'MX_Records', 'TXT_Records', 'NS_Records', 'Subdomains',
  'SSL_Certificates', 'Web_Services', 'Nmap_Results', 'Vulnerabilities',
];

const DNS_FIELDS = ['A_Records', 'MX_Records', 'TXT_Records', 'NS_Records'];

// Compare without leaking length or content through timing
function safeEqual(a, b) {
  const hash = (value) => crypto.createHash('sha256').update(String(value)).digest();
  return crypto.timingSafeEqual(hash(a), hash(b));
}

// Turn { "host": { ... } } into [{ key: "host", ... }]
function flatten(data) {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') {
    return Object.entries(data).map(([key, value]) =>
      value && typeof value === 'object' ? { key, ...value } : { key, value });
  }
  return data === undefined || data === null ? [] : [data];
}

function contains(item, text) {
  return JSON.stringify(item).toLowerCase().includes(String(text).toLowerCase());
}

function createApp(db, config) {
  const app = express();
  app.use(cors({ origin: config.clientOrigin }));
  app.use(express.json());

  const listCollections = async () =>
    (await db.listCollections().toArray())
      .map((c) => c.name)
      .filter((name) => !name.startsWith('system.'))
      .sort();

  const readAll = (name) => db.collection(name).find({}).toArray();

  app.get('/', (req, res) => res.json({ status: 'ok' }));

  app.post('/api/login', (req, res) => {
    const { email, password } = req.body || {};
    const emailOk = safeEqual(email, config.adminEmail);
    const passwordOk = safeEqual(password, config.adminPassword);
    if (!emailOk || !passwordOk) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const token = jwt.sign({ email }, config.jwtSecret, { algorithm: 'HS256', expiresIn: '2h' });
    res.json({ token });
  });

  // Every route below needs a valid token
  app.use('/api', (req, res, next) => {
    const token = (req.headers.authorization || '').split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Token missing' });
    try {
      req.user = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
      next();
    } catch {
      res.status(401).json({ error: 'Invalid or expired token' });
    }
  });

  app.get('/api/collections', async (req, res) => {
    res.json(await listCollections());
  });

  app.get('/api/summary', async (req, res) => {
    const summary = { totalScans: 0, totalSubdomains: 0, totalVulnerabilities: 0, totalDNSRecords: 0, totalPorts: 0 };
    const severities = {};

    for (const name of await listCollections()) {
      for (const doc of await readAll(name)) {
        summary.totalScans += 1;
        summary.totalSubdomains += (doc.Subdomains || []).length;
        DNS_FIELDS.forEach((field) => { summary.totalDNSRecords += (doc[field] || []).length; });
        Object.values(doc.Nmap_Results || {}).forEach((host) => {
          summary.totalPorts += (host.ports || []).length;
        });
        Object.values(doc.Vulnerabilities || {}).flat().forEach((vuln) => {
          const severity = vuln.severity || 'unknown';
          severities[severity] = (severities[severity] || 0) + 1;
          summary.totalVulnerabilities += 1;
        });
      }
    }

    const order = ['critical', 'high', 'medium', 'low', 'info', 'unknown'];
    summary.vulnerabilityBreakdown = Object.entries(severities)
      .map(([severity, count]) => ({ severity, count }))
      .sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity));
    res.json(summary);
  });

  // Only accept collections that exist
  app.param('collection', async (req, res, next, name) => {
    if (!(await listCollections()).includes(name)) {
      return res.status(404).json({ error: 'Collection not found' });
    }
    next();
  });

  app.get('/api/scans/:collection/search', async (req, res) => {
    const { value } = req.query;
    if (!value) return res.status(400).json({ error: "Missing 'value' query parameter" });
    const docs = await readAll(req.params.collection);
    res.json(docs.filter((doc) => contains(doc, value)));
  });

  app.get('/api/scans/:collection/:field', async (req, res) => {
    const { collection, field } = req.params;
    if (!FIELDS.includes(field)) return res.status(400).json({ error: 'Unknown field' });
    const docs = await readAll(collection);
    let items = docs.flatMap((doc) => flatten(doc[field]));
    if (req.query.filter) items = items.filter((item) => contains(item, req.query.filter));
    res.json(items);
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.status ? 'Bad request' : 'Server error' });
  });

  return app;
}

module.exports = { createApp, flatten };
