const express = require('express');
const router = express.Router();

const User = require('../models/user');

// WARNING: debug routes for local development only. Do NOT enable in production.

// GET /api/debug/check-user?email=...
router.get('/check-user', async (req, res) => {
  try {
    const email = req.query.email;
    if (!email) return res.status(400).json({ error: 'email query param required' });

    const found = await User.findOne({ email }).select('-passwordHash');
    const total = await User.countDocuments();

    return res.json({ env: { MONGODB_URI: process.env.MONGODB_URI || null }, found: !!found, user: found || null, totalUsers: total });
  } catch (err) {
    console.error('Debug check-user error', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/debug/all-users - List all users in database
router.get('/all-users', async (req, res) => {
  try {
    const users = await User.find().select('-passwordHash');
    return res.json({ 
      totalUsers: users.length, 
      users: users.map(u => ({ 
        id: u.id, 
        email: u.email, 
        name: u.name,
        enrollmentNumber: u.enrollmentNumber,
        registerNumber: u.registerNumber,
        role: u.role 
      }))
    });
  } catch (err) {
    console.error('Debug all-users error', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/debug/clear-users - Clear all users (BE CAREFUL!)
router.delete('/clear-users', async (req, res) => {
  try {
    const result = await User.deleteMany({});
    return res.json({ message: 'All users deleted', deletedCount: result.deletedCount });
  } catch (err) {
    console.error('Debug clear-users error', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/debug/delete-user?email=... - Delete specific user
router.delete('/delete-user', async (req, res) => {
  try {
    const { email, enrollmentNumber, registerNumber } = req.query;
    
    if (!email && !enrollmentNumber && !registerNumber) {
      return res.status(400).json({ error: 'Provide email, enrollmentNumber, or registerNumber' });
    }

    const query = {};
    if (email) query.email = email;
    if (enrollmentNumber) query.enrollmentNumber = enrollmentNumber;
    if (registerNumber) query.registerNumber = registerNumber;

    const result = await User.deleteOne(query);
    return res.json({ message: 'User deleted', deletedCount: result.deletedCount });
  } catch (err) {
    console.error('Debug delete-user error', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
