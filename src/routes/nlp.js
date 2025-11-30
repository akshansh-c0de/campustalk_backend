const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const nlpService = require('../services/nlp/simple_nlp');

router.post('/query', authMiddleware(), async (req,res)=>{
  try{
    const { text } = req.body;
    const user = req.user;
    const result = await nlpService.handle(text, user);
    // result should be {intent, answer, data}
    res.json({success:true, answer: result.answer, data: result.data});
  }catch(err){ console.error(err); res.status(500).json({success:false, answer:'Server error'}); }
});

module.exports = router;
