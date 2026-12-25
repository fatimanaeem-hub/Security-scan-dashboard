const { test, before, after } = require('node:test');
const assert = require('node:assert');
const jwt = require('jsonwebtoken');
const { createApp } = require('../app');
const db = require('../demo-db');

const config = {
  clientOrigin: 'http://localhost:3000', jwtSecret: 'test-only', adminEmail: 'a@example.com', adminPassword: 'test-only-password',
};
let server; let base; let token;

const get = (path, auth = token) =>
  fetch(base + path, { headers: auth ? { Authorization: `Bearer ${auth}` } : {} });
const login = (email, password) =>
  fetch(`${base}/api/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }),
  });

before(async () => {
  server = createApp(db, config).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  token = (await (await login(config.adminEmail, config.adminPassword)).json()).token;
});
after(() => server.close());

test('login rejects wrong and missing credentials', async () => {
  assert.equal((await login(config.adminEmail, 'wrong')).status, 401);
  assert.equal((await login()).status, 401);
});

test('data routes reject requests without a valid token', async () => {
  const forged = jwt.sign({ email: 'x' }, 'other-secret');
  for (const path of ['/api/collections', '/api/summary', '/api/scans/demo_example_com/Vulnerabilities']) {
    assert.equal((await get(path, null)).status, 401);
    assert.equal((await get(path, forged)).status, 401);
  }
});

test('summary counts every finding once', async () => {
  const summary = await (await get('/api/summary')).json();
  assert.equal(summary.totalScans, 2);
  assert.equal(summary.totalVulnerabilities, 8);
  assert.equal(summary.vulnerabilityBreakdown[0].severity, 'critical');
});

test('fields are flattened and can be filtered', async () => {
  const certs = await (await get('/api/scans/demo_example_com/SSL_Certificates')).json();
  assert.equal(certs[0].key, 'example.com');
  const hits = await (await get('/api/scans/demo_example_com/Subdomains?filter=admin')).json();
  assert.deepEqual(hits, ['admin.example.com']);
});

test('search finds matching scans', async () => {
  const hits = await (await get('/api/scans/demo_example_org/search?value=open-redirect')).json();
  assert.equal(hits.length, 1);
  assert.equal((await get('/api/scans/demo_example_org/search')).status, 400);
});

test('unknown collections and fields are refused', async () => {
  assert.equal((await get('/api/scans/users/Subdomains')).status, 404);
  assert.equal((await get('/api/scans/demo_example_com/_id')).status, 400);
});
