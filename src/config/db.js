const mysql = require('mysql2/promise');
let pool;
async function initDB(){
  pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'campustalk_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
  // test
  const conn = await pool.getConnection();
  await conn.ping();
  conn.release();
  console.log('MySQL pool created');
}
function getPool(){ if(!pool) throw new Error('DB pool not initialized'); return pool; }
module.exports = { initDB, getPool };
