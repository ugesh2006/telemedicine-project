const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// Ensure live_sessions table exists
const init = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS live_sessions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      patient_id INT NOT NULL,
      doctor_id INT NOT NULL,
      status ENUM('pending','active','ended','declined') DEFAULT 'pending',
      room_id VARCHAR(100) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  await db.query(`
    CREATE TABLE IF NOT EXISTS live_messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      session_id INT NOT NULL,
      sender_id INT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES live_sessions(id) ON DELETE CASCADE,
      FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
};
init().catch(console.error);

// POST /api/live/request — patient sends join request to doctor
router.post('/request', auth, async (req, res) => {
  const { doctorUserId } = req.body;
  if (!doctorUserId) return res.status(400).json({ message: 'doctorUserId required.' });
  try {
    // Cancel any existing pending session for this patient
    await db.query(
      `UPDATE live_sessions SET status='ended' WHERE patient_id=? AND status IN ('pending','active')`,
      [req.user.id]
    );
    const roomId = `room_${req.user.id}_${doctorUserId}_${Date.now()}`;
    const [result] = await db.query(
      `INSERT INTO live_sessions (patient_id, doctor_id, status, room_id) VALUES (?,?,?,?)`,
      [req.user.id, doctorUserId, 'pending', roomId]
    );
    // Notify doctor
    const [patient] = await db.query('SELECT full_name FROM users WHERE id=?', [req.user.id]);
    await db.query(
      `INSERT INTO notifications (user_id, title, message) VALUES (?,?,?)`,
      [doctorUserId, '🎥 Live Consultation Request', `${patient[0]?.full_name || 'A patient'} is requesting a live consultation. Please accept to join.`]
    );
    res.json({ sessionId: result.insertId, roomId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create session.' });
  }
});

// PUT /api/live/:id/accept — doctor accepts
router.put('/:id/accept', auth, async (req, res) => {
  try {
    await db.query(
      `UPDATE live_sessions SET status='active' WHERE id=? AND doctor_id=?`,
      [req.params.id, req.user.id]
    );
    const [rows] = await db.query('SELECT * FROM live_sessions WHERE id=?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Session not found.' });
    // Notify patient
    const [doctor] = await db.query('SELECT full_name FROM users WHERE id=?', [req.user.id]);
    await db.query(
      `INSERT INTO notifications (user_id, title, message) VALUES (?,?,?)`,
      [rows[0].patient_id, '✅ Live Consultation Accepted', `${doctor[0]?.full_name || 'Doctor'} accepted your live consultation request. Join now!`]
    );
    res.json({ message: 'Session accepted.', roomId: rows[0].room_id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to accept session.' });
  }
});

// PUT /api/live/:id/decline — doctor declines
router.put('/:id/decline', auth, async (req, res) => {
  try {
    await db.query(
      `UPDATE live_sessions SET status='declined' WHERE id=? AND doctor_id=?`,
      [req.params.id, req.user.id]
    );
    const [rows] = await db.query('SELECT patient_id FROM live_sessions WHERE id=?', [req.params.id]);
    if (rows.length > 0) {
      await db.query(
        `INSERT INTO notifications (user_id, title, message) VALUES (?,?,?)`,
        [rows[0].patient_id, '❌ Live Request Declined', 'The doctor is currently unavailable. Please try another doctor or book an appointment.']
      );
    }
    res.json({ message: 'Session declined.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to decline session.' });
  }
});

// PUT /api/live/:id/end — end session
router.put('/:id/end', auth, async (req, res) => {
  try {
    await db.query(`UPDATE live_sessions SET status='ended' WHERE id=?`, [req.params.id]);
    res.json({ message: 'Session ended.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to end session.' });
  }
});

// GET /api/live/status/:id — poll session status
router.get('/status/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT ls.*, 
        p.full_name AS patient_name,
        d.full_name AS doctor_name
       FROM live_sessions ls
       JOIN users p ON ls.patient_id = p.id
       JOIN users d ON ls.doctor_id = d.id
       WHERE ls.id=?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Session not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to get status.' });
  }
});

// GET /api/live/pending — doctor polls for pending requests
router.get('/pending', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT ls.*, p.full_name AS patient_name
       FROM live_sessions ls
       JOIN users p ON ls.patient_id = p.id
       WHERE ls.doctor_id=? AND ls.status='pending'
       ORDER BY ls.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch pending sessions.' });
  }
});

// GET /api/live/my-session — patient gets their active/pending session
router.get('/my-session', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT ls.*, d.full_name AS doctor_name
       FROM live_sessions ls
       JOIN users d ON ls.doctor_id = d.id
       WHERE ls.patient_id=? AND ls.status IN ('pending','active')
       ORDER BY ls.created_at DESC LIMIT 1`,
      [req.user.id]
    );
    res.json(rows[0] || null);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch session.' });
  }
});

// POST /api/live/:id/message — send live chat message
router.post('/:id/message', auth, async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ message: 'Message required.' });
  try {
    const [result] = await db.query(
      `INSERT INTO live_messages (session_id, sender_id, message) VALUES (?,?,?)`,
      [req.params.id, req.user.id, message]
    );
    res.json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send message.' });
  }
});

// GET /api/live/:id/messages — get live chat messages
router.get('/:id/messages', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT lm.*, u.full_name AS sender_name
       FROM live_messages lm
       JOIN users u ON lm.sender_id = u.id
       WHERE lm.session_id=?
       ORDER BY lm.created_at ASC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch messages.' });
  }
});

module.exports = router;
