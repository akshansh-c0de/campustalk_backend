// Simple rule-based NLP intent mapping for demo purposes.
// Maps text to intents and calls internal API helpers to fetch data.
const axios = require('axios');
const { getPool } = require('../../config/db');

async function handle(text, user){
  text = text.toLowerCase();
  if(text.includes('next class') || text.includes('when is my next class') || text.includes('next lecture')){
    // call timetable next endpoint
    // For demo we'll query DB directly
    const pool = getPool();
    const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const today = new Date();
    const day = dayNames[today.getDay()];
    const now = new Date().toTimeString().split(' ')[0];
    const [rows] = await pool.query('SELECT * FROM timetable WHERE branch=? AND semester=? AND section=? AND day=? AND start_time>? ORDER BY start_time LIMIT 1',
      [user.branch || 'CSE', user.semester || '1', user.section || 'A', day, now]);
    if(!rows.length) return { intent:'get_next_class', answer:'No more classes for today', data:[] };
    const cls = rows[0];
    return { intent:'get_next_class', answer:`Your next class is ${cls.subject} at ${cls.start_time}.`, data:cls };
  }
  if(text.includes('timetable') || text.includes('my timetable') || text.includes('show timetable')){
    return { intent:'get_timetable', answer:'Fetching timetable', data:[] };
  }
  if(text.includes('attendance') || text.includes('today\'s attendance') || text.includes('show today')){
    return { intent:'get_attendance', answer:"Fetching today's attendance", data:[] };
  }
  if(text.includes('notice') || text.includes('notice') || text.includes('announcement') || text.includes('latest notice')){
    // fetch latest notice
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM notices ORDER BY created_at DESC LIMIT 1');
    if(!rows.length) return { intent:'get_notices', answer:'No notices found', data:[] };
    const n = rows[0];
    return { intent:'get_notices', answer:`Latest notice: ${n.title} - ${n.body}`, data:n };
  }

  // fallback
  return { intent:'smalltalk', answer:"I'm sorry — I didn't understand that. Try asking 'When is my next class?' or 'Show today's attendance'.", data:{} };
}

module.exports = { handle };
