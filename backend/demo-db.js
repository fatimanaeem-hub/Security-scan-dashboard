// In-memory stand-in for MongoDB, used by demo mode and the tests
const sample = require('./sample-data.json');

module.exports = {
  listCollections: () => ({ toArray: async () => Object.keys(sample).map((name) => ({ name })) }),
  collection: (name) => ({ find: () => ({ toArray: async () => sample[name] || [] }) }),
};
