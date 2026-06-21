const express = require('express');

module.exports = function(db, authMiddleware) {
  const router = express.Router();

  // Get all tickets for the logged-in user
  router.get('/', authMiddleware, (req, res) => {
    const tickets = db.prepare(
      'SELECT * FROM tickets WHERE user_id = ? ORDER BY created_at DESC'
    ).all(req.user.id);
    res.json(tickets);
  });

  // Get a single ticket
  router.get('/:id', authMiddleware, (req, res) => {
    const ticket = db.prepare(
      'SELECT * FROM tickets WHERE id = ? AND user_id = ?'
    ).get(req.params.id, req.user.id);

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found.' });
    }
    res.json(ticket);
  });

  // Create a ticket
  router.post('/', authMiddleware, (req, res) => {
    const { title, description, priority } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required.' });
    }

    const result = db.prepare(
      'INSERT INTO tickets (title, description, priority, user_id) VALUES (?, ?, ?, ?)'
    ).run(title, description || '', priority || 'medium', req.user.id);

    const newTicket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(newTicket);
  });

  // Update a ticket (status, priority, etc.)
  router.put('/:id', authMiddleware, (req, res) => {
    const ticket = db.prepare(
      'SELECT * FROM tickets WHERE id = ? AND user_id = ?'
    ).get(req.params.id, req.user.id);

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found.' });
    }

    const { title, description, status, priority } = req.body;

    db.prepare(`
      UPDATE tickets
      SET title = ?, description = ?, status = ?, priority = ?
      WHERE id = ?
    `).run(
      title ?? ticket.title,
      description ?? ticket.description,
      status ?? ticket.status,
      priority ?? ticket.priority,
      req.params.id
    );

    const updated = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);
    res.json(updated);
  });

  // Delete a ticket
  router.delete('/:id', authMiddleware, (req, res) => {
    const ticket = db.prepare(
      'SELECT * FROM tickets WHERE id = ? AND user_id = ?'
    ).get(req.params.id, req.user.id);

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found.' });
    }

    db.prepare('DELETE FROM tickets WHERE id = ?').run(req.params.id);
    res.json({ message: 'Ticket deleted.' });
  });

  return router;
};