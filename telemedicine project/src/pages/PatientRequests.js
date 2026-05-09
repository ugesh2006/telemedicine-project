import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { getAppointments, updateAppointmentStatus } from '../services/api';

const formatDate = (d) => {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const statusColors = {
  pending:   { background: '#fffbeb', color: '#d69e2e', border: '1px solid #f6e05e' },
  confirmed: { background: '#ebf8ff', color: '#2b6cb0', border: '1px solid #90cdf4' },
  completed: { background: '#f0fff4', color: '#276749', border: '1px solid #9ae6b4' },
  cancelled: { background: '#fff5f5', color: '#c53030', border: '1px solid #feb2b2' },
};

const PatientRequests = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [filter, setFilter] = useState('pending');
  const [toast, setToast] = useState('');

  useEffect(() => {
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, []);

  const load = () => {
    getAppointments()
      .then(setAppointments)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const handleAction = async (id, status, patientName) => {
    setActionId(id);
    try {
      await updateAppointmentStatus(id, status);
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      setToast(
        status === 'confirmed'
          ? `✅ Appointment confirmed for ${patientName}.`
          : `❌ Appointment declined for ${patientName}.`
      );
      setTimeout(() => setToast(''), 4000);
    } catch (err) {
      alert(err.message);
    } finally {
      setActionId(null);
    }
  };

  const counts = {
    pending:   appointments.filter((a) => a.status === 'pending').length,
    confirmed: appointments.filter((a) => a.status === 'confirmed').length,
    completed: appointments.filter((a) => a.status === 'completed').length,
    cancelled: appointments.filter((a) => a.status === 'cancelled').length,
  };

  const filtered = filter === 'all' ? appointments : appointments.filter((a) => a.status === filter);

  return (
    <div style={s.container}>
      <Sidebar role="doctor" />
      <main style={s.main}>

        {/* Toast */}
        {toast && (
          <div style={s.toast}>
            {toast}
            <button style={s.toastClose} onClick={() => setToast('')}>✕</button>
          </div>
        )}

        {/* Header */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>Patient Requests</h1>
            <p style={s.sub}>Manage appointment requests from patients</p>
          </div>
          {counts.pending > 0 && (
            <div style={s.alertBanner}>
              🔔 You have <strong>{counts.pending}</strong> pending request{counts.pending > 1 ? 's' : ''} waiting!
            </div>
          )}
        </div>

        {/* Stats */}
        <div style={s.statsGrid}>
          {[
            { key: 'pending',   label: 'Pending',   emoji: '⏳', color: '#d69e2e' },
            { key: 'confirmed', label: 'Confirmed',  emoji: '✅', color: '#2b6cb0' },
            { key: 'completed', label: 'Completed',  emoji: '🏁', color: '#38a169' },
            { key: 'cancelled', label: 'Declined',   emoji: '❌', color: '#c53030' },
          ].map((st) => (
            <div
              key={st.key}
              className="card"
              style={{ display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer', border: filter === st.key ? `2px solid ${st.color}` : '2px solid transparent' }}
              onClick={() => setFilter(st.key)}
            >
              <div style={{ width: '52px', height: '52px', borderRadius: '12px', background: st.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>{st.emoji}</div>
              <div>
                <p style={{ fontSize: '13px', color: 'var(--gray-dark)', marginBottom: '4px' }}>{st.label}</p>
                <h3 style={{ fontSize: '26px', fontWeight: '700', color: st.color }}>{loading ? '...' : counts[st.key]}</h3>
              </div>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div style={s.filterRow}>
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((f) => (
            <button
              key={f}
              style={{ ...s.filterBtn, ...(filter === f ? s.filterActive : {}) }}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? `All (${appointments.length})` : `${f.charAt(0).toUpperCase() + f.slice(1)} (${counts[f] || 0})`}
              {f === 'pending' && counts.pending > 0 && (
                <span style={s.filterBadge}>{counts.pending}</span>
              )}
            </button>
          ))}
        </div>

        {/* Requests List — same card style as Doctor Dashboard */}
        <div className="card">
          <h2 style={s.cardTitle}>
            {filter === 'pending' ? '⏳' : filter === 'confirmed' ? '✅' : filter === 'completed' ? '🏁' : filter === 'cancelled' ? '❌' : '📋'}
            {' '}{filter === 'all' ? 'All Appointments' : `${filter.charAt(0).toUpperCase() + filter.slice(1)} Requests`}
          </h2>

          {loading ? (
            <p style={s.empty}>Loading...</p>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 0' }}>
              <p style={{ fontSize: '36px', marginBottom: '8px' }}>🎉</p>
              <p style={s.empty}>No {filter !== 'all' ? filter : ''} requests found.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filtered.map((apt) => (
                <div key={apt.id} style={s.reqCard}>
                  <div style={{ ...s.reqAvatar, background: apt.status === 'pending' ? '#d69e2e' : 'var(--primary)' }}>
                    {(apt.patient_name || 'P').charAt(0)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={s.reqName}>{apt.patient_name || 'Patient'}</p>
                    <p style={s.reqMeta}>📅 {formatDate(apt.appointment_date)} &nbsp; ⏰ {apt.appointment_time}</p>
                    {apt.reason && <p style={s.reqReason}>📝 {apt.reason}</p>}
                    <p style={s.reqTime}>Requested: {new Date(apt.created_at).toLocaleString()}</p>
                  </div>
                  <div style={s.reqRight}>
                    <span style={{ fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: '20px', display: 'inline-block', ...(statusColors[apt.status] || statusColors.pending) }}>
                      {apt.status?.charAt(0).toUpperCase() + apt.status?.slice(1)}
                    </span>
                    {apt.status === 'pending' && (
                      <div style={s.reqActions}>
                        <button
                          className="btn btn-primary"
                          style={{ fontSize: '13px', padding: '8px 16px', background: '#38a169' }}
                          disabled={actionId === apt.id}
                          onClick={() => handleAction(apt.id, 'confirmed', apt.patient_name)}
                        >
                          {actionId === apt.id ? '...' : '✅ Accept'}
                        </button>
                        <button
                          className="btn btn-outline"
                          style={{ fontSize: '13px', padding: '8px 16px', color: '#c53030', borderColor: '#feb2b2' }}
                          disabled={actionId === apt.id}
                          onClick={() => handleAction(apt.id, 'cancelled', apt.patient_name)}
                        >
                          ❌ Decline
                        </button>
                      </div>
                    )}
                    {apt.status === 'confirmed' && (
                      <button
                        style={{ fontSize: '12px', padding: '6px 14px', background: '#276749', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', marginTop: '6px' }}
                        disabled={actionId === apt.id}
                        onClick={() => handleAction(apt.id, 'completed', apt.patient_name)}
                      >
                        {actionId === apt.id ? '...' : '🏁 Mark Complete'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
};

const s = {
  container: { display: 'flex', background: 'var(--background)', minHeight: '100vh' },
  main: { marginLeft: '260px', padding: '32px', width: 'calc(100% - 260px)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '12px' },
  title: { fontSize: '28px', fontWeight: '700', color: 'var(--text)', marginBottom: '4px' },
  sub: { fontSize: '14px', color: 'var(--gray-dark)' },
  alertBanner: { background: '#fffbeb', border: '1.5px solid #f6e05e', color: '#744210', padding: '12px 20px', borderRadius: '10px', fontSize: '14px', fontWeight: '500' },
  toast: { position: 'fixed', top: '24px', right: '24px', zIndex: 9999, background: 'white', border: '1px solid #9ae6b4', borderLeft: '5px solid #38a169', borderRadius: '10px', padding: '14px 20px', fontSize: '14px', color: '#276749', fontWeight: '500', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', display: 'flex', alignItems: 'center', gap: '12px', maxWidth: '420px' },
  toastClose: { background: 'none', border: 'none', cursor: 'pointer', color: '#a0aec0', fontSize: '16px', marginLeft: 'auto' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', marginBottom: '28px' },
  filterRow: { display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' },
  filterBtn: { padding: '8px 16px', border: '1px solid var(--gray-light)', borderRadius: '20px', background: 'white', fontSize: '13px', fontWeight: '500', cursor: 'pointer', color: 'var(--gray-dark)', display: 'flex', alignItems: 'center', gap: '6px' },
  filterActive: { background: 'var(--primary)', color: 'white', border: '1px solid var(--primary)' },
  filterBadge: { background: '#c53030', color: 'white', borderRadius: '10px', padding: '1px 7px', fontSize: '11px', fontWeight: '700' },
  cardTitle: { fontSize: '17px', fontWeight: '600', color: 'var(--text)', marginBottom: '16px' },
  empty: { fontSize: '14px', color: 'var(--gray-dark)', textAlign: 'center', padding: '16px 0' },
  reqCard: { display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '16px', background: '#fffbeb', borderRadius: '10px', border: '1px solid #f6e05e' },
  reqAvatar: { width: '44px', height: '44px', borderRadius: '50%', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: '700', flexShrink: 0 },
  reqName: { fontSize: '15px', fontWeight: '600', color: 'var(--text)', marginBottom: '4px' },
  reqMeta: { fontSize: '13px', color: 'var(--text)', marginBottom: '2px' },
  reqReason: { fontSize: '12px', color: 'var(--gray-dark)', fontStyle: 'italic', marginBottom: '2px' },
  reqTime: { fontSize: '11px', color: '#a0aec0' },
  reqRight: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px', flexShrink: 0 },
  reqActions: { display: 'flex', gap: '6px', marginTop: '4px' },
};

export default PatientRequests;
