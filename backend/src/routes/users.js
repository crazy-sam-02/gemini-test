const express = require('express');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const User = require('../models/user');

const router = express.Router();

// GET /api/users - Admin only: List all users
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(200, parseInt(req.query.limit) || 50);
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.semester) filter.semester = req.query.semester;
    if (req.query.section) filter.section = req.query.section;

    const [total, users] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter).select('-passwordHash').sort({ createdAt: -1 }).skip(skip).limit(limit)
    ]);

    const pages = Math.max(1, Math.ceil(total / limit));
    return res.json({ users, total, page, pages });
  } catch (err) {
    console.error('Get Users Error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/users/:id - Get user by ID (admin or self)
router.get('/:id', requireAuth, async (req, res) => {
  try {
    // Allow admins or the user themselves
    if (req.user.role !== 'admin' && req.user.id.toString() !== req.params.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) return res.status(404).json({ error: 'User not found' });

    return res.json({ user });
  } catch (err) {
    console.error('Get User Error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
