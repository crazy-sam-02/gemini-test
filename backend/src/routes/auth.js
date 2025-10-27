const express = require('express');
const bcrypt = require('bcrypt');
const validate = require('../middleware/validate');
const { registerStudentSchema, registerAdminSchema, loginSchema } = require('../validators/schemas');
const jwt = require('jsonwebtoken');

const User = require('../models/user');
const Admin = require('../models/admin');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

// Register Student
router.post('/register/student', validate(registerStudentSchema), async (req, res) => {
  try {
    const {
      name, email, password, semester, section,
      year, dept, enrollmentNumber, registerNumber
    } = req.validatedBody;

    // Check for existing email in both collections
    const existingStudent = await User.findOne({ email });
    const existingAdmin = await Admin.findOne({ email });
    
    if (existingStudent || existingAdmin) {
      return res.status(409).json({ error: 'Email already in use' });
    }

    // Check for existing enrollment number
    const existingEnrollment = await User.findOne({ enrollmentNumber });
    if (existingEnrollment) {
      return res.status(409).json({ error: 'Enrollment number already in use' });
    }

    // Check for existing register number
    const existingRegister = await User.findOne({ registerNumber });
    if (existingRegister) {
      return res.status(409).json({ error: 'Register number already in use' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name, email, passwordHash, 
      role: 'student',
      semester, section, year, dept, 
      enrollmentNumber, registerNumber
    });

    const token = jwt.sign({ id: user._id, role: 'student', collection: 'users' }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, { 
      httpOnly: true, 
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
    });

    const userSafe = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: 'student',
      semester: user.semester,
      section: user.section,
      year: user.year,
      dept: user.dept,
      enrollmentNumber: user.enrollmentNumber,
      registerNumber: user.registerNumber
    };

    return res.status(201).json({ user: userSafe });
  } catch (err) {
    console.error('Student Registration Error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Register Admin
router.post('/register/admin', validate(registerAdminSchema), async (req, res) => {
  try {
    const {
      name, email, password, semester, section,
      year, dept, adminId, designation
    } = req.validatedBody;

    // Check for existing email in both collections
    const existingStudent = await User.findOne({ email });
    const existingAdmin = await Admin.findOne({ email });
    
    if (existingStudent || existingAdmin) {
      return res.status(409).json({ error: 'Email already in use' });
    }

    // Check for existing admin ID if provided
    if (adminId) {
      const existingAdminId = await Admin.findOne({ adminId });
      if (existingAdminId) {
        return res.status(409).json({ error: 'Admin ID already in use' });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const admin = await Admin.create({
      name, email, passwordHash,
      role: 'admin',
      semester, section, year, dept,
      adminId, designation
    });

    const token = jwt.sign({ id: admin._id, role: 'admin', collection: 'admins' }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, { 
      httpOnly: true, 
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
    });

    const adminSafe = {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: 'admin',
      semester: admin.semester,
      section: admin.section,
      year: admin.year,
      dept: admin.dept,
      adminId: admin.adminId,
      designation: admin.designation
    };

    return res.status(201).json({ user: adminSafe });
  } catch (err) {
    console.error('Admin Registration Error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Login
router.post('/login', validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.validatedBody;

    // Check in Student collection
    let user = await User.findOne({ email });
    let role = 'student';
    let collection = 'users';

    // If not found in students, check in Admin collection
    if (!user) {
      user = await Admin.findOne({ email });
      role = 'admin';
      collection = 'admins';
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id, role: role, collection: collection }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, { 
      httpOnly: true, 
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
    });

    const userSafe = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: role,
      semester: user.semester,
      section: user.section,
      year: user.year,
      dept: user.dept,
      ...(role === 'student' && {
        enrollmentNumber: user.enrollmentNumber,
        registerNumber: user.registerNumber
      }),
      ...(role === 'admin' && {
        adminId: user.adminId,
        designation: user.designation
      })
    };

    return res.json({ user: userSafe });
  } catch (err) {
    console.error('Login Error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Me
router.get('/me', async (req, res) => {
  try {
    const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '');
    console.log('Auth /me called, token exists:', !!token);
    
    if (!token) return res.status(401).json({ error: 'Not authenticated' });

    const payload = jwt.verify(token, JWT_SECRET);
    console.log('Token verified, user ID:', payload.id, 'role:', payload.role);
    
    // Check which collection based on token
    let user;
    if (payload.collection === 'admins') {
      user = await Admin.findById(payload.id).select('-passwordHash');
    } else {
      user = await User.findById(payload.id).select('-passwordHash');
    }
    
    if (!user) {
      console.log('User not found in database');
      return res.status(401).json({ error: 'Not authenticated' });
    }

    console.log('User found:', user.email);
    
    // Add role to response
    const userResponse = {
      ...user.toObject(),
      role: payload.role
    };

    return res.json({ user: userResponse });
  } catch (err) {
    console.error('Auth Me Error:', err.message);
    return res.status(401).json({ error: 'Invalid token' });
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ ok: true });
});

module.exports = router;
