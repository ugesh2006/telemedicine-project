const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, 'photo_' + req.user.id + path.extname(file.originalname)),
});
const upload = multer({ storage });

const docStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${file.fieldname}_${req.user.id}_${Date.now()}${path.extname(file.originalname)}`),
});
const uploadDocs = multer({ storage: docStorage }).fields([
  { name: 'aadhar_image', maxCount: 1 },
  { name: 'degree_certificate', maxCount: 1 },
]);

// GET /api/users/profile - get current user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, full_name, email, phone, role, photo, blood_group, blood_sugar, weight, height, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'User not found.' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch profile.' });
  }
});

// PUT /api/users/profile - update profile
router.put('/profile', auth, upload.single('photo'), async (req, res) => {
  const { fullName, phone, bloodGroup, bloodSugar, weight, height } = req.body;
  const photo = req.file ? req.file.filename : null;

  try {
    if (photo) {
      await db.query(
        'UPDATE users SET full_name=?, phone=?, photo=?, blood_group=?, blood_sugar=?, weight=?, height=? WHERE id=?',
        [fullName, phone, photo, bloodGroup||null, bloodSugar||null, weight||null, height||null, req.user.id]
      );
    } else {
      await db.query(
        'UPDATE users SET full_name=?, phone=?, blood_group=?, blood_sugar=?, weight=?, height=? WHERE id=?',
        [fullName, phone, bloodGroup||null, bloodSugar||null, weight||null, height||null, req.user.id]
      );
    }
    res.json({ message: 'Profile updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update profile.' });
  }
});

// PUT /api/users/change-password
router.put('/change-password', auth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Both passwords are required.' });
  }

  try {
    const [rows] = await db.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
    const isMatch = await bcrypt.compare(currentPassword, rows[0].password);
    if (!isMatch) return res.status(401).json({ message: 'Current password is incorrect.' });

    const hashed = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);
    res.json({ message: 'Password changed successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to change password.' });
  }
});

// GET /api/users/all - admin only
router.get('/all', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied.' });

  try {
    const [rows] = await db.query(
      'SELECT id, full_name, email, phone, role, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch users.' });
  }
});

// GET /api/users/notifications - get notifications for user
router.get('/notifications', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch notifications.' });
  }
});

// PUT /api/users/notifications/:id/read
router.put('/notifications/:id/read', auth, async (req, res) => {
  try {
    await db.query('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ message: 'Notification marked as read.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update notification.' });
  }
});

// GET /api/users/doctor-verification - get doctor verification status
router.get('/doctor-verification', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT aadhar_number, aadhar_image, degree_certificate, is_verified, verification_status FROM doctors WHERE user_id = ?',
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Doctor not found.' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch verification status.' });
  }
});

// POST /api/users/doctor-verification - upload aadhar and verify
router.post('/doctor-verification', auth, uploadDocs, async (req, res) => {
  if (req.user.role !== 'doctor') return res.status(403).json({ message: 'Only doctors can submit verification.' });

  const { aadhar_number } = req.body;
  if (!aadhar_number) return res.status(400).json({ message: 'Aadhar number is required.' });

  const cleanAadhar = aadhar_number.replace(/\s/g, '');
  if (!/^\d{12}$/.test(cleanAadhar)) {
    return res.status(400).json({ message: 'Invalid Aadhar number. Must be exactly 12 digits.' });
  }

  try {
    // Simple validation: 12 digits, not all same, not starting with 0 or 1
    const isValid = !/^(\d)\1{11}$/.test(cleanAadhar) && cleanAadhar[0] !== '0' && cleanAadhar[0] !== '1';
    const status = isValid ? 'verified' : 'rejected';
    const aadharFile = req.files?.aadhar_image?.[0]?.filename || null;

    await db.query(
      'UPDATE doctors SET aadhar_number=?, verification_status=?, is_verified=?' + (aadharFile ? ', aadhar_image=?' : '') + ' WHERE user_id=?',
      aadharFile ? [cleanAadhar, status, isValid ? 1 : 0, aadharFile, req.user.id] : [cleanAadhar, status, isValid ? 1 : 0, req.user.id]
    );

    await db.query('INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)', [
      req.user.id,
      isValid ? '\u2705 Verification Successful' : '\u274c Verification Failed',
      isValid ? 'Your Aadhar is verified. You are now visible to patients.' : 'Invalid Aadhar number. Please re-submit.',
    ]);

    res.json({ message: isValid ? 'Verified successfully!' : 'Verification failed.', verified: isValid, verification_status: status });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Verification failed. Please try again.' });
  }
});

module.exports = router;
