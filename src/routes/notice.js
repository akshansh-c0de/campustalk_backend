const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { getPool } = require('../config/db');

router.post('/', authMiddleware(['Admin','Faculty']), async (req,res)=>{
  try{
    const { title, body, audience } = req.body; // audience: 'All' or JSON filter
    const pool = getPool();
    const [r] = await pool.query('INSERT INTO notices (title, body, audience, created_at) VALUES (?,?,?,NOW())', [title, body, audience || 'All']);
    res.json({success:true, answer:'Notice created', data:{id:r.insertId}});
  }catch(err){ console.error(err); res.status(500).json({success:false, answer:'Server error'}); }
});

router.get('/', authMiddleware(), async (req,res)=>{
  try{
    const { role } = req.user;
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM notices ORDER BY created_at DESC LIMIT 20');
    res.json({success:true, answer:'Notices fetched', data:rows});
  }catch(err){ console.error(err); res.status(500).json({success:false, answer:'Server error'}); }
});

module.exports = router;
