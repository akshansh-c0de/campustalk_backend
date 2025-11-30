const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { getPool } = require('../config/db');

router.post('/signup',
  body('name').isLength({min:2}),
  body('email').isEmail(),
  body('password').isLength({min:6}),
  body('role').isIn(['Admin','Faculty','Student']),
  async (req, res) => {
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({success:false, answer:'Validation failed', data: errors.array()});
    const { name, email, password, role } = req.body;
    try{
      const pool = getPool();
      const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
      if(rows.length) return res.status(400).json({success:false, answer:'Email already registered'});
      const hash = await bcrypt.hash(password, 10);
      const [result] = await pool.query('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)',[name,email,hash,role]);
      const userId = result.insertId;
      const token = jwt.sign({id:userId, name, email, role}, process.env.JWT_SECRET, {expiresIn:'8h'});
      res.json({success:true, answer:'Signup successful', data:{token}});
    }catch(err){
      console.error(err);
      res.status(500).json({success:false, answer:'Server error'});
    }
});

router.post('/login',
  body('email').isEmail(),
  body('password').isLength({min:6}),
  async (req,res)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({success:false, answer:'Validation failed', data: errors.array()});
    const { email, password } = req.body;
    try{
      const pool = getPool();
      const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
      if(!rows.length) return res.status(400).json({success:false, answer:'Invalid credentials'});
      const user = rows[0];
      const match = await bcrypt.compare(password, user.password);
      if(!match) return res.status(400).json({success:false, answer:'Invalid credentials'});
      const token = jwt.sign({id:user.id, name:user.name, email:user.email, role:user.role}, process.env.JWT_SECRET, {expiresIn:'8h'});
      res.json({success:true, answer:'Login successful', data:{token}});
    }catch(err){
      console.error(err);
      res.status(500).json({success:false, answer:'Server error'});
    }
});

module.exports = router;
