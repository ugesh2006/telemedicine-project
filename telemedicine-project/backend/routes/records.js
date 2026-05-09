const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `record_${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// GET /api/records
router.get('/', auth, async (req, res) => {
  try {
    let rows;
    if (req.user.role === 'patient') {
      [rows] = await db.query(
        `SELECT r.*,
                COALESCE(d.full_name, u.full_name) AS doctor_name
         FROM medical_records r
         LEFT JOIN doctors d ON r.doctor_id = d.id
         LEFT JOIN users u ON r.doctor_user_id = u.id
         WHERE r.patient_user_id = ?
         ORDER BY r.created_at DESC`,
        [req.user.id]
      );
    } else if (req.user.role === 'doctor') {
      [rows] = await db.query(
        `SELECT r.*,
                COALESCE(p.full_name, u.full_name) AS patient_name
         FROM medical_records r
         LEFT JOIN patients p ON r.patient_user_id = p.user_id
         LEFT JOIN users u ON r.patient_user_id = u.id
         WHERE r.doctor_user_id = ?
         ORDER BY r.created_at DESC`,
        [req.user.id]
      );
    } else {
      [rows] = await db.query('SELECT * FROM medical_records ORDER BY created_at DESC');
    }
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch records.' });
  }
});

// POST /api/records - doctor submits consultation report
router.post('/', auth, upload.single('attachment'), async (req, res) => {
  if (req.user.role !== 'doctor' && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Only doctors can add records.' });
  }

  const { patientUserId, diagnosis, prescription, notes } = req.body;
  const filePath = req.file ? req.file.filename : null;

  if (!diagnosis || !diagnosis.trim()) {
    return res.status(400).json({ message: 'Diagnosis is required.' });
  }

  try {
    // Step 1: Resolve patient ID
    let finalPatientId = patientUserId && patientUserId !== 'null' && patientUserId !== 'undefined'
      ? parseInt(patientUserId)
      : null;

    // Step 2: If not provided, find from this doctor's appointments
    if (!finalPatientId) {
      const [apts] = await db.query(
        `SELECT patient_user_id FROM appointments
         WHERE doctor_user_id = ?
         ORDER BY updated_at DESC, created_at DESC LIMIT 1`,
        [req.user.id]
      );
      if (apts.length > 0) finalPatientId = apts[0].patient_user_id;
    }

    // Step 3: Last resort - most recent appointment in system
    if (!finalPatientId) {
      const [apts] = await db.query(
        `SELECT patient_user_id FROM appointments ORDER BY created_at DESC LIMIT 1`
      );
      if (apts.length > 0) finalPatientId = apts[0].patient_user_id;
    }

    if (!finalPatientId) {
      return res.status(400).json({ message: 'No patient found. Please ensure you have an appointment.' });
    }

    // Step 4: Get doctor info
    const [doctorRows] = await db.query('SELECT id, full_name FROM doctors WHERE user_id = ?', [req.user.id]);
    const [userRows]   = await db.query('SELECT full_name FROM users WHERE id = ?', [req.user.id]);
    const doctorId     = doctorRows.length > 0 ? doctorRows[0].id : null;
    const doctorName   = doctorRows.length > 0 ? doctorRows[0].full_name : (userRows[0]?.full_name || 'Doctor');

    // Step 5: Insert record
    await db.query(
      `INSERT INTO medical_records (patient_user_id, doctor_user_id, doctor_id, diagnosis, prescription, notes, file_path)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [finalPatientId, req.user.id, doctorId, diagnosis.trim(), prescription || null, notes || null, filePath]
    );

    // Step 6: Notify patient
    await db.query(
      'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
      [finalPatientId, '\ud83d\udccb Consultation Report Ready',
       `${doctorName} has sent your consultation report. View and download it from Medical Records.`]
    );

    console.log(`✅ Report saved: doctor=${req.user.id}, patient=${finalPatientId}, diagnosis=${diagnosis}`);
    res.status(201).json({ message: 'Report sent to patient successfully.' });

  } catch (err) {
    console.error('❌ Records error:', err.message);
    res.status(500).json({ message: 'Failed to save report: ' + err.message });
  }
});

// DELETE /api/records/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM medical_records WHERE id = ?', [req.params.id]);
    res.json({ message: 'Record deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete record.' });
  }
});

module.exports = router;
