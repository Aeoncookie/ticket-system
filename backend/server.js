require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');

const authMiddleware = require('./middleware');

const app = express();
app.use(cors());
app.use(express.json());

const db = new Database('tickets.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'open',
    priority TEXT DEFAULT 'medium',
    user_id INTEGER NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

const authRoutes = require('./auth')(db);
const ticketRoutes = require('./tickets')(db, authMiddleware);

app.use('/auth', authRoutes);
app.use('/tickets', ticketRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Ticket System API is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});