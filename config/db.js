/**
 * config/db.js
 * SQL Server connection (Production Ready)
 */

const sql = require('mssql');
require('dotenv').config();

// ===============================
// Database Configuration
// ===============================
const dbConfig = {
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,

  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: process.env.DB_TRUST_CERT === 'true',
    enableArithAbort: true,
  },

  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },

  connectionTimeout: 15000,
  requestTimeout: 15000,
};

// Global pool
let pool;

/**
 * Connect to SQL Server
 */
async function connectDB() {
  try {
    if (pool) return pool;

    pool = await sql.connect(dbConfig);

    console.log('========================================');
    console.log('✅ SQL Server Connected Successfully');
    console.log(`   Server   : ${dbConfig.server}`);
    console.log(`   Database : ${dbConfig.database}`);
    console.log('========================================');

    return pool;
  } catch (err) {
    console.error('========================================');
    console.error('❌ SQL Server Connection Failed');
    console.error('Error:', err.message);
    console.error('Check DB_SERVER / DB_USER / DB_PASSWORD in .env');
    console.error('========================================');
    process.exit(1);
  }
}

/**
 * Get current pool
 */
function getPool() {
  if (!pool) {
    throw new Error('Database not connected. Call connectDB() first.');
  }
  return pool;
}

/**
 * Query helper (Safe with parameters)
 * @param {string} queryString
 * @param {Object} params
 */
async function query(queryString, params = {}) {
  try {
    const request = getPool().request();

    for (const [name, { type, value }] of Object.entries(params)) {
      request.input(name, type, value);
    }

    const result = await request.query(queryString);
    return result;
  } catch (err) {
    console.error('----------------------------------------');
    console.error('❌ SQL Query Error');
    console.error('Query:', queryString);
    console.error('Error:', err.message);
    console.error('----------------------------------------');
    throw err;
  }
}

module.exports = {
  sql,
  connectDB,
  getPool,
  query,
};