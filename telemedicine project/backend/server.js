const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// ─── Middleware ───────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── Routes ──────────────────────────────────────────────
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/doctors',      require('./routes/doctors'));
app.use('/api/records',      require('./routes/records'));
app.use('/api/messages',     require('./routes/messages'));
app.use('/api/live',         require('./routes/live'));
app.use('/api/users',        require('./routes/users'));

// ─── Health Check ─────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'TeleMed Backend is running' });
});

// ─── 404 Handler ──────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found.` });
});

// ─── Global Error Handler ─────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);
  res.status(500).json({ message: 'Internal server error.' });
});

// ─── Start Server ─────────────────────────────────────────
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('\n========================================');
  console.log('  TeleMed Backend Server Started');
  console.log(`  URL     : http://localhost:${PORT}`);
  console.log(`  Database: ${process.env.DB_NAME}`);
  console.log(`  Frontend: http://localhost:3000`);
  console.log('========================================\n');

  // Test DB connection after server starts
  const db = require('./config/db');

  
  db.query('SELECT 1')
    .then(() => console.log('✅ MySQL Database Connected Successfully!\n'))
    .catch((err) => {
      console.error('❌ MySQL Connection Failed!');
      console.error('   Error  :', err.message);
      console.error('   Fix    : Open backend/.env and set the correct DB_PASSWORD\n');
    });
});
