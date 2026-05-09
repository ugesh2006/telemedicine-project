import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { getAppointments, cancelAppointment, getUser } from '../services/api';

const formatDate = (d) => {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const STATUS = {
  pending:   { bg: '#fffbeb', color: '#d69e2e', border: '#f6e05e', label: '⏳ Pending',   dot: '#d69e2e' },
  confirmed: { bg: '#ebf8ff', color: '#2b6cb0', border: '#90cdf4', label: '✅ Confirmed', dot: '#2b6cb0' },
  completed: { bg: '#f0fff4', color: '#276749', border: '#9ae6b4', label: '🏁 Completed', dot: '#38a169' },
  cancelled: { bg: '#fff5f5', color: '#c53030', border: '#feb2b2', label: '❌ Cancelled', dot: '#c53030' },
};

const MyAppointments = () => {
  const navigate = useNavigate();
  const user = getUser();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    getAppointments()
      .then(setAppointments)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    setCancellingId(id);
    try {
      await cancelAppointment(id);
      setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status: 'cancelled' } : a));
    } catch (err) {
      alert(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  const filtered = filter === 'all' ? appointments : appointments.filter((a) => a.status === filter);

  const counts = {
    all:       appointments.length,
    pending:   appointments.filter((a) => a.status === 'pending').length,
    confirmed: appointments.filter((a) => a.status === 'confirmed').length,
    completed: appointments.filter((a) => a.status === 'completed').length,
    cancelled: appointments.filter((a) => a.status === 'cancelled').length,
  };

  return (
    <div style={s.container}>
      <Sidebar role="patient" />
      <main style={s.main}>

        {/* Header */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>My Appointments</h1>
            <p style={s.sub}>Track all your booked appointments</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/book-appointment')}>
            + Book New Appointment
          </button>
        </div>

        {/* Summary Cards */}
        <div style={s.summaryGrid}>
          {[
            { key: 'all',       label: 'Total',     emoji: '📋', color: '#805ad5' },
            { key: 'pending',   label: 'Pending',   emoji: '⏳', color: '#d69e2e' },
            { key: 'confirmed', label: 'Confirmed', emoji: '✅', color: '#2b6cb0' },
            { key: 'completed', label: 'Completed', emoji: '🏁', color: '#38a169' },
            { key: 'cancelled', label: 'Cancelled', emoji: '❌', color: '#c53030' },
          ].map((c) => (
            <div
              key={c.key}
              className="card"
              style={{ ...s.summaryCard, border: filter === c.key ? `2px solid ${c.color}` : '2px solid transparent', cursor: 'pointer' }}
              onClick={() => setFilter(c.key)}
            >
              <span style={{ fontSize: '28px' }}>{c.emoji}</span>
              <div>
                <p style={{ fontSize: '22px', fontWeight: '700', color: c.color }}>{loading ? '...' : counts[c.key]}</p>
                <p style={{ fontSize: '12px', color: 'var(--gray-dark)' }}>{c.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div style={s.filterRow}>
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((f) => (
            <button
              key={f}
              style={{ ...s.filterBtn, ...(filter === f ? s.filterBtnActive : {}) }}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)} ({counts[f]})
            </button>
          ))}
        </div>

        {/* Appointments List */}
        {loading ? (
          <div style={s.emptyBox}>
            <p style={{ fontSize: '36px' }}>⏳</p>
            <p style={s.emptyText}>Loading appointments...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div style={s.emptyBox}>
            <p style={{ fontSize: '48px', marginBottom: '12px' }}>📅</p>
            <p style={s.emptyText}>No {filter !== 'all' ? filter : ''} appointments found.</p>
            <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => navigate('/book-appointment')}>
              Book an Appointment
            </button>
          </div>
        ) : (
          <div style={s.list}>
            {filtered.map((apt) => {
              const st = STATUS[apt.status] || STATUS.pending;
              return (
                <div key={apt.id} style={{ ...s.card, borderLeft: `4px solid ${st.dot}` }}>
                  {/* Left — Doctor Info */}
                  <div style={s.doctorSection}>
                    <div>
                      <p style={s.doctorName}>{apt.doctor_name || 'Doctor'}</p>
                      <p style={s.specialty}>{apt.specialty || 'Specialist'}</p>
                    </div>
                  </div>

                  {/* Middle — Date & Time */}
                  <div style={s.dateSection}>
                    <div style={s.dateBox}>
                      <span style={s.dateIcon}>📅</span>
                      <div>
                        <p style={s.dateLabel}>Date</p>
                        <p style={s.dateValue}>{formatDate(apt.appointment_date)}</p>
                      </div>
                    </div>
                    <div style={s.dateBox}>
                      <span style={s.dateIcon}>⏰</span>
                      <div>
                        <p style={s.dateLabel}>Time</p>
                        <p style={s.dateValue}>{apt.appointment_time}</p>
                      </div>
                    </div>
                  </div>

                  {/* Reason */}
                  {apt.reason && (
                    <div style={s.reasonBox}>
                      <p style={s.reasonLabel}>Reason</p>
                      <p style={s.reasonText}>📝 {apt.reason}</p>
                    </div>
                  )}

                  {/* Right — Status & Action */}
                  <div style={s.rightSection}>
                    <span style={{ ...s.statusBadge, background: st.bg, color: st.color, border: `1px solid ${st.border}` }}>
                      {st.label}
                    </span>
                    <p style={s.bookedOn}>Booked: {new Date(apt.created_at).toLocaleDateString('en-IN')}</p>
                    {apt.status === 'confirmed' && (
                      <div style={s.confirmedNote}>
                        🎉 Doctor confirmed your appointment!
                      </div>
                    )}
                    {(apt.status === 'pending' || apt.status === 'confirmed') && (
                      <button
                        style={s.cancelBtn}
                        onClick={() => handleCancel(apt.id)}
                        disabled={cancellingId === apt.id}
                      >
                        {cancellingId === apt.id ? 'Cancelling...' : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

const s = {
  container: { display: 'flex', background: 'var(--background)', minHeight: '100vh' },
  main: { marginLeft: '260px', padding: '32px', width: 'calc(100% - 260px)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' },
  title: { fontSize: '28px', fontWeight: '700', color: 'var(--text)', marginBottom: '4px' },
  sub: { fontSize: '14px', color: 'var(--gray-dark)' },

  summaryGrid: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '24px' },
  summaryCard: { display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', borderRadius: '12px', transition: 'all 0.2s' },

  filterRow: { display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' },
  filterBtn: { padding: '8px 16px', border: '1px solid var(--gray-light)', borderRadius: '20px', background: 'white', fontSize: '13px', fontWeight: '500', cursor: 'pointer', color: 'var(--gray-dark)' },
  filterBtnActive: { background: 'var(--primary)', color: 'white', border: '1px solid var(--primary)' },

  emptyBox: { textAlign: 'center', padding: '60px 0' },
  emptyText: { fontSize: '15px', color: 'var(--gray-dark)' },

  list: { display: 'flex', flexDirection: 'column', gap: '16px' },
  card: {
    background: 'white', borderRadius: '12px', padding: '20px 24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    display: 'grid', gridTemplateColumns: '220px 1fr 1fr 180px',
    gap: '16px', alignItems: 'center',
  },

  doctorSection: { display: 'flex', alignItems: 'center', gap: '12px' },
  avatar: { width: '48px', height: '48px', borderRadius: '50%', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: '700', flexShrink: 0 },
  doctorName: { fontSize: '15px', fontWeight: '700', color: 'var(--text)', marginBottom: '3px' },
  specialty: { fontSize: '12px', color: 'var(--gray-dark)' },

  dateSection: { display: 'flex', gap: '20px' },
  dateBox: { display: 'flex', alignItems: 'center', gap: '8px' },
  dateIcon: { fontSize: '20px' },
  dateLabel: { fontSize: '11px', color: 'var(--gray-dark)', marginBottom: '2px' },
  dateValue: { fontSize: '14px', fontWeight: '600', color: 'var(--text)' },

  reasonBox: {},
  reasonLabel: { fontSize: '11px', color: 'var(--gray-dark)', marginBottom: '3px' },
  reasonText: { fontSize: '13px', color: 'var(--text)' },

  rightSection: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' },
  statusBadge: { fontSize: '12px', fontWeight: '600', padding: '5px 14px', borderRadius: '20px', display: 'inline-block' },
  bookedOn: { fontSize: '11px', color: '#a0aec0' },
  confirmedNote: { fontSize: '12px', color: '#276749', background: '#f0fff4', padding: '6px 10px', borderRadius: '8px', textAlign: 'center' },
  cancelBtn: { padding: '6px 14px', background: 'none', border: '1px solid #feb2b2', color: '#c53030', borderRadius: '8px', fontSize: '12px', cursor: 'pointer', fontWeight: '500' },
};

export default MyAppointments;
