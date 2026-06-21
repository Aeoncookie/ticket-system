import React, { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const { user, logout } = useAuth();

  useEffect(() => {
    loadTickets();
  }, []);

  async function loadTickets() {
    setLoading(true);
    try {
      const res = await api.get('/tickets');
      setTickets(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function createTicket(e) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await api.post('/tickets', { title, description, priority });
      setTitle('');
      setDescription('');
      setPriority('medium');
      setShowForm(false);
      loadTickets();
    } catch (err) {
      console.error(err);
    }
  }

  async function updateStatus(id, status) {
    try {
      await api.put(`/tickets/${id}`, { status });
      loadTickets();
    } catch (err) {
      console.error(err);
    }
  }

  async function deleteTicket(id) {
    try {
      await api.delete(`/tickets/${id}`);
      loadTickets();
    } catch (err) {
      console.error(err);
    }
  }

  const filteredTickets = filter === 'all'
    ? tickets
    : tickets.filter(t => t.status === filter);

  const counts = {
    all: tickets.length,
    open: tickets.filter(t => t.status === 'open').length,
    in_progress: tickets.filter(t => t.status === 'in_progress').length,
    closed: tickets.filter(t => t.status === 'closed').length,
  };

  return (
    <div className="tickets-page">
      <header className="header">
        <div className="header-left">
          <span className="brand">🎫 TicketDesk</span>
        </div>
        <div className="header-right">
          <span className="user-greeting">Hi, {user?.name?.split(' ')[0]}</span>
          <button className="logout-btn" onClick={logout}>Log out</button>
        </div>
      </header>

      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">My Tickets</h1>
            <p className="page-subtitle">{tickets.length} total</p>
          </div>
          <button className="add-btn" onClick={() => setShowForm(true)}>+ New ticket</button>
        </div>

        <div className="filter-row">
          <button className={filter === 'all' ? 'filter-btn active' : 'filter-btn'} onClick={() => setFilter('all')}>
            All ({counts.all})
          </button>
          <button className={filter === 'open' ? 'filter-btn active' : 'filter-btn'} onClick={() => setFilter('open')}>
            Open ({counts.open})
          </button>
          <button className={filter === 'in_progress' ? 'filter-btn active' : 'filter-btn'} onClick={() => setFilter('in_progress')}>
            In Progress ({counts.in_progress})
          </button>
          <button className={filter === 'closed' ? 'filter-btn active' : 'filter-btn'} onClick={() => setFilter('closed')}>
            Closed ({counts.closed})
          </button>
        </div>

        {loading ? (
          <p className="empty-state">Loading tickets...</p>
        ) : filteredTickets.length === 0 ? (
          <p className="empty-state">No tickets here yet.</p>
        ) : (
          <div className="tickets-list">
            {filteredTickets.map(ticket => (
              <div className="ticket-card" key={ticket.id}>
                <div className="ticket-main">
                  <div className="ticket-top">
                    <h3>{ticket.title}</h3>
                    <span className={`priority-badge priority-${ticket.priority}`}>
                      {ticket.priority}
                    </span>
                  </div>
                  {ticket.description && <p className="ticket-desc">{ticket.description}</p>}
                  <p className="ticket-date">
                    {new Date(ticket.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                <div className="ticket-actions">
                  <select
                    value={ticket.status}
                    onChange={e => updateStatus(ticket.id, e.target.value)}
                    className={`status-select status-${ticket.status}`}
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="closed">Closed</option>
                  </select>
                  <button className="delete-btn" onClick={() => deleteTicket(ticket.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <form className="modal" onClick={e => e.stopPropagation()} onSubmit={createTicket}>
            <h2>New ticket</h2>

            <label>Title</label>
            <input
              type="text"
              placeholder="What's the issue?"
              value={title}
              onChange={e => setTitle(e.target.value)}
              autoFocus
              required
            />

            <label>Description</label>
            <textarea
              placeholder="Add more details (optional)"
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
            />

            <label>Priority</label>
            <select value={priority} onChange={e => setPriority(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

            <div className="modal-actions">
              <button type="button" className="cancel-btn" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="confirm-btn">Create ticket</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}