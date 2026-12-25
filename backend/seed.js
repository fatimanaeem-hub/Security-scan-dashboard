// Loads the sample scans into MongoDB. Replaces only the two demo collections.
require('dotenv').config({ quiet: true });
const { MongoClient } = require('mongodb');
const sample = require('./sample-data.json');

async function main() {
  const client = new MongoClient(process.env.MONGO_URI || 'mongodb://localhost:27017');
  await client.connect();
  const db = client.db(process.env.DB_NAME || 'security_scans');
  for (const [name, docs] of Object.entries(sample)) {
    await db.collection(name).deleteMany({});
    await db.collection(name).insertMany(docs.map((doc) => ({ ...doc })));
    console.log(`Loaded ${docs.length} scan(s) into ${name}`);
  }
  await client.close();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
