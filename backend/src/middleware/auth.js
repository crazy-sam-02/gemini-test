const jwt = require('jsonwebtoken');
const User = require('../models/user');
const Admin = require('../models/admin');

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Not authenticated' });

    const payload = jwt.verify(token, JWT_SECRET);
    
    // Fetch user from appropriate collection
    let user;
    if (payload.collection === 'admins') {
      user = await Admin.findById(payload.id).select('-passwordHash');
    } else {
      user = await User.findById(payload.id).select('-passwordHash');
    }
    
    if (!user) return res.status(401).json({ error: 'Not authenticated' });

    req.user = { 
      id: user._id, 
      role: payload.role, 
      semester: user.semester, 
      section: user.section,
      collection: payload.collection 
    };
    next();
  } catch (err) {
    console.error('Auth error', err);
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Requires admin' });
  next();
}

module.exports = { requireAuth, requireAdmin };
