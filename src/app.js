require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { initDB } = require('./config/db');
const authRoutes = require('./routes/auth');
const timetableRoutes = require('./routes/timetable');
const attendanceRoutes = require('./routes/attendance');
const noticeRoutes = require('./routes/notice');
const nlpRoutes = require('./routes/nlp');
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

// initialize DB pool
initDB();

app.use('/api/auth', authRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/notice', noticeRoutes);
app.use('/api/nlp', nlpRoutes);

app.get('/', (req, res) => res.send({success:true, answer:'CAMPUSTALK backend running'}));

app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
