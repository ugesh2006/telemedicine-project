const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// GET /api/messages/conversations
router.get('/conversations', auth, async (req, res) => {
  const uid = req.user.id;
  try {
    // Get all unique users this person has chatted with
    const [sent] = await db.query(
      `SELECT DISTINCT receiver_id AS other_id FROM messages WHERE sender_id = ?`, [uid]
    );
    const [received] = await db.query(
      `SELECT DISTINCT sender_id AS other_id FROM messages WHERE receiver_id = ?`, [uid]
    );

    const otherIds = [...new Set([...sent, ...received].map((r) => r.other_id))];

    if (otherIds.length === 0) return res.json([]);

    const conversations = [];
    for (const otherId of otherIds) {
      const [userRows] = await db.query(
        `SELECT id, full_name, role FROM users WHERE id = ?`, [otherId]
      );
      if (userRows.length === 0) continue;

      const [lastMsg] = await db.query(
        `SELECT message, created_at FROM messages
         WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
         ORDER BY created_at DESC LIMIT 1`,
        [uid, otherId, otherId, uid]
      );

      const [unreadRows] = await db.query(
        `SELECT COUNT(*) AS cnt FROM messages
         WHERE sender_id = ? AND receiver_id = ? AND is_read = 0`,
        [otherId, uid]
      );

      conversations.push({
        other_user_id: otherId,
        other_user_name: userRows[0].full_name,
        other_user_role: userRows[0].role,
        last_message: lastMsg[0]?.message || '',
        last_time: lastMsg[0]?.created_at || null,
        unread_count: unreadRows[0].cnt,
      });
    }

    // Sort by last message time desc
    conversations.sort((a, b) => new Date(b.last_time) - new Date(a.last_time));
    res.json(conversations);
  } catch (err) {
    console.error('conversations error:', err.message);
    res.status(500).json({ message: 'Failed to fetch conversations.' });
  }
});

// GET /api/messages/:userId
router.get('/:userId', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT m.*, u.full_name AS sender_name
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE (m.sender_id = ? AND m.receiver_id = ?)
          OR (m.sender_id = ? AND m.receiver_id = ?)
       ORDER BY m.created_at ASC`,
      [req.user.id, req.params.userId, req.params.userId, req.user.id]
    );
    // Mark as read
    await db.query(
      `UPDATE messages SET is_read = 1 WHERE sender_id = ? AND receiver_id = ?`,
      [req.params.userId, req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch messages.' });
  }
});

// POST /api/messages
router.post('/', auth, async (req, res) => {
  const { receiverId, message } = req.body;
  if (!receiverId || !message) {
    return res.status(400).json({ message: 'Receiver and message are required.' });
  }
  try {
    const [result] = await db.query(
      `INSERT INTO messages (sender_id, receiver_id, message) VALUES (?, ?, ?)`,
      [req.user.id, receiverId, message]
    );
    res.status(201).json({ message: 'Message sent.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to send message.' });
  }
});

module.exports = router;
