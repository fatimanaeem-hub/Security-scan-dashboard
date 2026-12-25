require('dotenv').config({ quiet: true });
const crypto = require('crypto');
const { MongoClient } = require('mongodb');
const { createApp } = require('./app');

const demo = process.argv.includes('--demo');

async function main() {
  const config = {
    clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
    jwtSecret: process.env.JWT_SECRET,
    adminEmail: process.env.ADMIN_EMAIL,
    adminPassword: process.env.ADMIN_PASSWORD,
  };

  let db;
  if (demo) {
    config.jwtSecret = crypto.randomBytes(32).toString('hex');
    config.adminEmail = 'demo@example.com';
    config.adminPassword = crypto.randomBytes(6).toString('hex');
    db = require('./demo-db');
    console.log(`Demo login: ${config.adminEmail} / ${config.adminPassword}`);
  } else {
    if (!config.jwtSecret || !config.adminEmail || !config.adminPassword) {
      throw new Error('Set JWT_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD in .env');
    }
    const client = new MongoClient(process.env.MONGO_URI || 'mongodb://localhost:27017');
    await client.connect();
    db = client.db(process.env.DB_NAME || 'security_scans');
  }

  const port = process.env.PORT || 3001;
  const host = demo ? '127.0.0.1' : undefined;
  createApp(db, config).listen(port, host, () => console.log(`API running at http://localhost:${port}`));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
