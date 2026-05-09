const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// GET /api/doctors - get all VERIFIED doctors only
router.get('/', async (req, res) => {
  try {
    const { specialty } = req.query;
    let query = 'SELECT id, user_id, full_name, email, phone, specialty, experience, rating, available_slots, photo, is_verified, verification_status FROM doctors WHERE is_verified = 1';
    const params = [];
    if (specialty) { query += ' AND specialty = ?'; params.push(specialty); }
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch doctors.' });
  }
});

// GET /api/doctors/:id - get single doctor
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, user_id, full_name, email, phone, specialty, experience, rating, available_slots, photo FROM doctors WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Doctor not found.' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch doctor.' });
  }
});

// PUT /api/doctors/profile - update doctor profile
router.put('/profile', auth, async (req, res) => {
  if (req.user.role !== 'doctor') return res.status(403).json({ message: 'Access denied.' });

  const { specialty, experience, availableSlots } = req.body;
  try {
    await db.query(
      'UPDATE doctors SET specialty = ?, experience = ?, available_slots = ? WHERE user_id = ?',
      [specialty, experience, availableSlots, req.user.id]
    );
    res.json({ message: 'Profile updated.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update profile.' });
  }
});

module.exports = router;
