const jwt = require('jsonwebtoken');
const { getPool } = require('../config/db');

function authMiddleware(requiredRoles = []) {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if(!authHeader) return res.status(401).json({success:false, answer:'Missing authorization header'});
      const token = authHeader.split(' ')[1];
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = payload;
      if(requiredRoles.length && !requiredRoles.includes(payload.role)){
        return res.status(403).json({success:false, answer:'Forbidden: insufficient role'});
      }
      next();
    } catch(err){
      return res.status(401).json({success:false, answer:'Invalid or expired token'});
    }
  }
}
module.exports = { authMiddleware };
