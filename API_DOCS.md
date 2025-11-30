# CAMPUSTALK API Documentation (short)

Base: /api

## Auth
POST /api/auth/signup
Body: {name,email,password,role}

POST /api/auth/login
Body: {email,password}

## Timetable
POST /api/timetable  (Admin/Faculty) create entry
GET /api/timetable?branch=&semester=&section=&day=  fetch timetable
GET /api/timetable/next?branch=&semester=&section=  get next class

## Attendance
POST /api/attendance/mark  (Faculty) {timetable_id,date,present_student_ids}
GET /api/attendance/summary?student_id=
GET /api/attendance/today?student_id=

## Notices
POST /api/notice  (Admin/Faculty) {title,body,audience}
GET /api/notice

## NLP
POST /api/nlp/query  {text}

All protected routes require header: Authorization: Bearer <token>

Responses:
{
  "success": true,
  "answer": "TTS message text",
  "data": {...}
}
