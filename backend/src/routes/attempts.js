const express = require('express');
const router = express.Router();

const Attempt = require('../models/attempt');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// GET /api/attempts/my - get all attempts for the logged in student
router.get('/my', requireAuth, async (req, res) => {
    try {
        const attempts = await Attempt.find({ studentId: req.user.id }).sort({ createdAt: -1 });
        res.json({ attempts });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/attempts - admin only. Optional query: testId, page, limit
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const filter = {};
    if (req.query.testId) filter.testId = req.query.testId;

    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(200, parseInt(req.query.limit) || 50);
    const skip = (page - 1) * limit;

    const [total, attempts] = await Promise.all([
      Attempt.countDocuments(filter),
      Attempt.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    ]);

    const pages = Math.max(1, Math.ceil(total / limit));
    // optionally populate student info
    const studentIds = Array.from(new Set(attempts.map(a => a.studentId).filter(Boolean)));
    const User = require('../models/user');
    const students = await User.find({ _id: { $in: studentIds } }).select('name email semester section');
    const studentMap = new Map(students.map(s => [s.id, s]));

    const attemptsWithStudent = attempts.map(a => {
      const attemptObj = a.toJSON();
      attemptObj.student = studentMap.get(a.studentId?.toString()) || null;
      return attemptObj;
    });

    res.json({ attempts: attemptsWithStudent, total, page, pages });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
