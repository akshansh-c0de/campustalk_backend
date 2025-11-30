# Postman Testing Guide

1. Set base URL: http://localhost:5000/api
2. Signup a user (POST /auth/signup) -> copy token
3. Set Authorization header: Bearer <token>
4. Create timetable, mark attendance, create notice
5. Use /api/nlp/query with text: 'When is my next class?' to test voice assistant flow.
