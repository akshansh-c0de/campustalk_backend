const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { getPool } = require('../config/db');

// Create timetable (Admin/Faculty)
router.post('/', authMiddleware(['Admin','Faculty']), async (req,res)=>{
  try{
    const { branch, semester, section, day, start_time, end_time, subject, faculty_id } = req.body;
    const pool = getPool();
    const [r] = await pool.query('INSERT INTO timetable (branch,semester,section,day,start_time,end_time,subject,faculty_id) VALUES (?,?,?,?,?,?,?,?)',
      [branch,semester,section,day,start_time,end_time,subject,faculty_id]);
    res.json({success:true, answer:'Timetable entry created', data:{id:r.insertId}});
  }catch(err){ console.error(err); res.status(500).json({success:false, answer:'Server error'}); }
});

// Fetch timetable by filters (any authenticated)
router.get('/', authMiddleware(), async (req,res)=>{
  try{
    const { branch, semester, section, day, userId } = req.query;
    const pool = getPool();
    let sql = 'SELECT t.*, u.name as faculty_name FROM timetable t LEFT JOIN users u ON u.id = t.faculty_id WHERE 1=1';
    const params = [];
    if(branch){ sql += ' AND branch = ?'; params.push(branch); }
    if(semester){ sql += ' AND semester = ?'; params.push(semester); }
    if(section){ sql += ' AND section = ?'; params.push(section); }
    if(day){ sql += ' AND day = ?'; params.push(day); }
    const [rows] = await pool.query(sql, params);
    res.json({success:true, answer:'Timetable fetched', data:rows});
  }catch(err){ console.error(err); res.status(500).json({success:false, answer:'Server error'}); }
});

// get next class for a user (simple)
router.get('/next', authMiddleware(), async (req,res)=>{
  try{
    const { userId, branch, semester, section } = req.query;
    // For simplicity, fetch today's classes and pick next by start_time > now
    const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const today = new Date();
    const day = dayNames[today.getDay()];
    const now = today.toTimeString().split(' ')[0];
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM timetable WHERE branch=? AND semester=? AND section=? AND day=? AND start_time>? ORDER BY start_time LIMIT 1',
      [branch,semester,section,day, now]);
    if(!rows.length) return res.json({success:true, answer:'No more classes for today', data:[]});
    const cls = rows[0];
    res.json({success:true, answer:`Your next class is ${cls.subject} at ${cls.start_time}.`, data:cls});
  }catch(err){ console.error(err); res.status(500).json({success:false, answer:'Server error'}); }
});

module.exports = router;
