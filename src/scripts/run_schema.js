const fs = require('fs');
const { initDB, getPool } = require('../config/db');
require('dotenv').config();
(async ()=>{
  await initDB();
  const sql = fs.readFileSync(__dirname + '/schema.sql','utf8');
  const pool = getPool();
  const stmts = sql.split(/;\s*\n/).filter(s=>s.trim());
  for(const s of stmts){
    try{ await pool.query(s); }catch(err){ console.error('Error executing:', err.message); }
  }
  console.log('Schema applied (best-effort).');
  process.exit(0);
})();
