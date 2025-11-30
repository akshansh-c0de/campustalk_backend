const { initDB, getPool } = require('../config/db');
require('dotenv').config();
(async ()=>{
  await initDB();
  const pool = getPool();
  try{
    await pool.query("INSERT INTO users (name,email,password,role) VALUES ('Admin User','admin@example.com','$2b$10$examplehashforadmin', 'Admin')");
  }catch(e){ console.error(e.message); }
  console.log('Seed run (note: password is placeholder).');
  process.exit(0);
})();
