const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { getPool } = require('../config/db');

// mark attendance (Faculty) - can mark multiple student ids for a timetable entry
router.post('/mark', authMiddleware(['Faculty','Admin']), async (req,res)=>{
  try{
    const { timetable_id, date, present_student_ids } = req.body; // present_student_ids = [1,2,3]
    const pool = getPool();
    // insert attendance record
    const [r] = await pool.query('INSERT INTO attendance_meta (timetable_id, date, created_at) VALUES (?,?,NOW())', [timetable_id, date]);
    const metaId = r.insertId;
    const values = present_student_ids.map(id => `(${metaId}, ${id})`).join(',');
    if(values.length) await pool.query('INSERT INTO attendance (meta_id, student_id) VALUES ' + values);
    res.json({success:true, answer:'Attendance marked', data:{metaId}});
  }catch(err){ console.error(err); res.status(500).json({success:false, answer:'Server error'}); }
});

// student view summary
router.get('/summary', authMiddleware(['Student','Admin','Faculty']), async (req,res)=>{
  try{
    const { student_id } = req.query;
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT a.student_id, COUNT(a.id) as present_days, COUNT(am.id) as total_days FROM attendance a JOIN attendance_meta am ON a.meta_id = am.id WHERE a.student_id = ?',
      [student_id]
    );
    res.json({success:true, answer:'Attendance summary', data:rows[0] || {}});
  }catch(err){ console.error(err); res.status(500).json({success:false, answer:'Server error'}); }
});

// today's attendance for voice query
router.get('/today', authMiddleware(['Student','Admin','Faculty']), async (req,res)=>{
  try{
    const { student_id } = req.query;
    const pool = getPool();
    const [rows] = await pool.query('SELECT am.date, t.subject, IF(a.student_id IS NULL,0,1) as present FROM attendance_meta am LEFT JOIN attendance a ON a.meta_id=am.id AND a.student_id=? JOIN timetable t ON t.id=am.timetable_id WHERE am.date = CURDATE()', [student_id]);
    res.json({success:true, answer:"Today's attendance fetched", data:rows});
  }catch(err){ console.error(err); res.status(500).json({success:false, answer:'Server error'}); }
});

module.exports = router;
