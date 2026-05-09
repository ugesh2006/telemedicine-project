const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// GET /api/appointments - get appointments for logged-in user
router.get('/', auth, async (req, res) => {
  try {
    let rows;
    if (req.user.role === 'patient') {
      [rows] = await db.query(
        `SELECT a.*, d.full_name AS doctor_name, d.specialty
         FROM appointments a
         JOIN doctors d ON a.doctor_id = d.id
         WHERE a.patient_user_id = ?
         ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
        [req.user.id]
      );
    } else if (req.user.role === 'doctor') {
      [rows] = await db.query(
        `SELECT a.*, COALESCE(p.full_name, u.full_name) AS patient_name
         FROM appointments a
         LEFT JOIN patients p ON a.patient_user_id = p.user_id
         LEFT JOIN users u ON a.patient_user_id = u.id
         WHERE a.doctor_user_id = ?
         ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
        [req.user.id]
      );
    } else {
      [rows] = await db.query(
        `SELECT a.*, d.full_name AS doctor_name, p.full_name AS patient_name
         FROM appointments a
         JOIN doctors d ON a.doctor_user_id = d.user_id
         JOIN patients p ON a.patient_user_id = p.user_id
         ORDER BY a.appointment_date DESC`
      );
    }
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch appointments.' });
  }
});

// POST /api/appointments - book an appointment
router.post('/', auth, async (req, res) => {
  const { doctorId, appointmentDate, appointmentTime, reason } = req.body;

  if (!doctorId || !appointmentDate || !appointmentTime) {
    return res.status(400).json({ message: 'Doctor, date, and time are required.' });
  }

  try {
    const [doctor] = await db.query('SELECT user_id FROM doctors WHERE id = ?', [doctorId]);
    if (doctor.length === 0) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    const [doctorInfo] = await db.query('SELECT full_name FROM doctors WHERE id = ?', [doctorId]);
    const doctorName = doctorInfo[0]?.full_name || 'Doctor';

    const [result] = await db.query(
      `INSERT INTO appointments (patient_user_id, doctor_id, doctor_user_id, appointment_date, appointment_time, reason, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [req.user.id, doctorId, doctor[0].user_id, appointmentDate, appointmentTime, reason || '']
    );

    // Save notification for patient
    await db.query(
      `INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)`,
      [
        req.user.id,
        'Appointment Booked',
        `Your appointment with ${doctorName} is booked for ${appointmentDate} at ${appointmentTime}. Status: Pending confirmation.`
      ]
    );

    res.status(201).json({
      message: 'Appointment booked successfully.',
      appointmentId: result.insertId,
      doctorName,
      appointmentDate,
      appointmentTime,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to book appointment.' });
  }
});

// PUT /api/appointments/:id/status - update appointment status (doctor/admin)
router.put('/:id/status', auth, async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status.' });
  }

  try {
    await db.query('UPDATE appointments SET status = ? WHERE id = ?', [status, req.params.id]);

    // When doctor accepts or declines — notify patient + send message
    if (status === 'confirmed' || status === 'cancelled') {
      const [rows] = await db.query(
        `SELECT a.patient_user_id, a.appointment_date, a.appointment_time,
                d.full_name AS doctor_name
         FROM appointments a
         JOIN doctors d ON a.doctor_id = d.id
         WHERE a.id = ?`,
        [req.params.id]
      );

      if (rows.length > 0) {
        const { patient_user_id, appointment_date, appointment_time, doctor_name } = rows[0];
        const isAccepted = status === 'confirmed';
        const msgText = isAccepted
          ? `✅ Your appointment on ${appointment_date} at ${appointment_time} has been CONFIRMED by ${doctor_name}. Please be ready on time.`
          : `❌ Your appointment on ${appointment_date} at ${appointment_time} has been DECLINED by ${doctor_name}. Please book another slot.`;

        // Send message from doctor to patient
        await db.query(
          'INSERT INTO messages (sender_id, receiver_id, message) VALUES (?, ?, ?)',
          [req.user.id, patient_user_id, msgText]
        );

        // Save notification for patient
        await db.query(
          'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
          [
            patient_user_id,
            isAccepted ? 'Appointment Confirmed ✅' : 'Appointment Declined ❌',
            msgText
          ]
        );
      }
    }

    res.json({ message: 'Appointment status updated.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update appointment.' });
  }
});

// DELETE /api/appointments/:id - cancel appointment
router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM appointments WHERE id = ? AND patient_user_id = ?', [req.params.id, req.user.id]);
    res.json({ message: 'Appointment cancelled.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to cancel appointment.' });
  }
});

module.exports = router;
