const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { sendRegistrationEmail, sendRegistrationSMS, sendOTPEmail } = require('../config/notifications');
const { authMiddleware } = require('../middleware/auth');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'Name, email, phone and password are required' });
    }

    const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const hash = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    const [result] = await db.execute(
      'INSERT INTO users (name, email, phone, password_hash, role, is_verified, otp_code, otp_expiry) VALUES (?, ?, ?, ?, "user", FALSE, ?, ?)',
      [name, email, phone || null, hash, otp, expiry]
    );

    // Send OTP (non-blocking)
    sendOTPEmail(email, otp).catch(console.error);

    res.status(201).json({
      message: 'OTP sent to email. Please verify.',
      userId: result.insertId,
      email
    });
  } catch (err) {
    console.error('[REGISTER ERROR]', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    
    if (rows.length === 0) return res.status(404).json({ message: 'User not found' });
    
    const user = rows[0];
    if (user.is_verified) return res.status(400).json({ message: 'Already verified' });
    
    if (user.otp_code !== otp) return res.status(400).json({ message: 'Invalid OTP code' });
    
    if (new Date() > new Date(user.otp_expiry)) {
      return res.status(400).json({ message: 'OTP has expired' });
    }

    await db.execute('UPDATE users SET is_verified = TRUE, otp_code = NULL, otp_expiry = NULL WHERE id = ?', [user.id]);

    // Send welcome notifications now
    sendRegistrationEmail(user.email, user.name).catch(console.error);
    sendRegistrationSMS(user.phone, user.name).catch(console.error);

    res.json({ message: 'Verification successful. You can now login.' });
  } catch (err) {
    res.status(500).json({ message: 'Verification failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role },
      process.env.JWT_SECRET || 'coffee_secret',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role }
    });
  } catch (err) {
    console.error('[LOGIN ERROR]', err);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// POST /api/auth/admin-login
router.post('/admin-login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ? AND role = "admin"', [email]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Admin account not found' });
    }
    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid admin credentials' });
    }
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: 'admin' },
      process.env.JWT_SECRET || 'coffee_secret',
      { expiresIn: '1d' }
    );
    res.json({
      message: 'Admin login successful',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: 'admin' }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/auth/profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { address, phone } = req.body;
    const userId = req.user.id;

    if (address !== undefined) {
      await db.execute('UPDATE users SET address = ? WHERE id = ?', [address, userId]);
    }
    if (phone !== undefined) {
      await db.execute('UPDATE users SET phone = ? WHERE id = ?', [phone, userId]);
    }

    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    console.error('[PROFILE UPDATE ERROR]', err);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

module.exports = router;
