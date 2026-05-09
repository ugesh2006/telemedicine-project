import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { getAppointments, updateAppointmentStatus, getUser, getPendingLiveSessions, acceptLiveSession, declineLiveSession, getDoctorVerification } from '../services/api';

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

const DoctorDashboard = () => {
  const user = getUser();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [toast, setToast] = useState('');
  const [liveRequests, setLiveRequests] = useState([]);
  const [liveAction, setLiveAction] = useState(null);
  const [isVerified, setIsVerified] = useState(true);
  const [showVerifyAlert, setShowVerifyAlert] = useState(true);

  useEffect(() => {
    getAppointments()
      .then(setAppointments)
      .catch(() => {})
      .finally(() => setLoading(false));
    const loadLive = () => getPendingLiveSessions().then(setLiveRequests).catch(() => {});
    loadLive();
    const interval = setInterval(loadLive, 5000);
    getDoctorVerification().then((data) => {
      setIsVerified(data.is_verified === 1 || data.verification_status === 'verified');
    }).catch(() => {});
    return () => clearInterval(interval);
  }, []);

  const pending   = appointments.filter((a) => a.status === 'pending');
  const confirmed = appointments.filter((a) => a.status === 'confirmed');
  const completed = appointments.filter((a) => a.status === 'completed');

  const handleLiveAccept = async (req) => {
    setLiveAction(req.id);
    try {
      const res = await acceptLiveSession(req.id);
      setLiveRequests((prev) => prev.filter((r) => r.id !== req.id));
      navigate(`/consultation?sessionId=${req.id}&roomId=${res.roomId}&patientName=${encodeURIComponent(req.patient_name)}&patientId=${req.patient_user_id}&role=doctor`);
    } catch (err) { alert(err.message); }
    finally { setLiveAction(null); }
  };

  const handleLiveDecline = async (id) => {
    setLiveAction(id);
    try {
      await declineLiveSession(id);
      setLiveRequests((prev) => prev.filter((r) => r.id !== id));
    } catch {}
    finally { setLiveAction(null); }
  };

  const handleAction = async (id, status, patientName) => {
    setActionId(id);
    try {
      await updateAppointmentStatus(id, status);
      setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status } : a));
      const msg = status === 'confirmed'
        ? `✅ Appointment confirmed for ${patientName}. Message sent to patient.`
        : `❌ Appointment declined for ${patientName}. Patient has been notified.`;
      setToast(msg);
      setTimeout(() => setToast(''), 4000);
    } catch (err) {
      alert(err.message);
    } finally {
      setActionId(null);
    }
  };

  return (
    <div style={s.container}>
      <Sidebar role="doctor" />
      <main style={s.main}>
        <style>{`@keyframes livePulse { 0%,100%{opacity:1} 50%{opacity:0.85} }
          @keyframes alertBlink { 0%,100%{box-shadow:0 0 0 0 rgba(229,62,62,0.5)} 50%{box-shadow:0 0 0 10px rgba(229,62,62,0)} }
          @keyframes dotBlink { 0%,100%{opacity:1} 50%{opacity:0.2} }
        `}</style>

        {/* Verification Alert */}
        {!isVerified && showVerifyAlert && (
          <div style={s.verifyAlert}>
            <div style={s.verifyAlertDot} />
            <div style={{ flex: 1 }}>
              <p style={s.verifyAlertTitle}>⚠️ Complete Your Verification!</p>
              <p style={s.verifyAlertDesc}>
                You are <strong>not verified</strong> yet. Patients cannot see you in the appointment list until you upload your <strong>Aadhar card</strong> and <strong>Degree Certificate</strong>.
              </p>
            </div>
            <button style={s.verifyAlertBtn} onClick={() => navigate('/doctor/verification')}>Verify Now →</button>
            <button style={s.verifyAlertClose} onClick={() => setShowVerifyAlert(false)}>✕</button>
          </div>
        )}

        {/* Toast */}
        {toast && (
          <div style={s.toast}>
            {toast}
            <button style={s.toastClose} onClick={() => setToast('')}>✕</button>
          </div>
        )}

        {/* Live Request Alerts */}
        {liveRequests.map((req) => (
          <div key={req.id} style={s.liveAlert}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
              <span style={{ fontSize: '28px', animation: 'livePulse 1.5s infinite' }}>🎥</span>
              <div>
                <p style={{ fontSize: '15px', fontWeight: '700', color: '#1a202c', marginBottom: '2px' }}>
                  Live Consultation Request!
                </p>
                <p style={{ fontSize: '13px', color: '#4a5568' }}>
                  <strong>{req.patient_name}</strong> is requesting a live consultation right now.
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexShrink: 0 }}>
              <button
                style={s.liveAcceptBtn}
                disabled={liveAction === req.id}
                onClick={() => handleLiveAccept(req)}
              >
                {liveAction === req.id ? '⏳...' : '✅ Accept & Join'}
              </button>
              <button
                style={s.liveDeclineBtn}
                disabled={liveAction === req.id}
                onClick={() => handleLiveDecline(req.id)}
              >
                ❌ Decline
              </button>
            </div>
          </div>
        ))}

        {/* Header */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>Doctor Dashboard</h1>
            <p style={s.sub}>Welcome, {user?.fullName || 'Doctor'} 👨⚕️</p>
          </div>
          {pending.length > 0 && (
            <a href="/doctor/requests" style={s.notifBtn}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: '22px', height: '22px' }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span style={s.notifBadge}>{pending.length}</span>
              <span style={{ fontSize: '14px', fontWeight: '600' }}>Patient Requests</span>
            </a>
          )}
        </div>

        {/* Stats */}
        <div style={s.statsGrid}>
          {[
            { label: 'Pending Requests', value: pending.length,   emoji: '⏳', color: '#d69e2e' },
            { label: 'Confirmed',        value: confirmed.length, emoji: '✅', color: '#2b6cb0' },
            { label: 'Completed',        value: completed.length, emoji: '🏁', color: '#38a169' },
            { label: 'Total',            value: appointments.length, emoji: '📋', color: '#805ad5' },
          ].map((st) => (
            <div key={st.label} className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '52px', height: '52px', borderRadius: '12px', background: st.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>{st.emoji}</div>
              <div>
                <p style={{ fontSize: '13px', color: 'var(--gray-dark)', marginBottom: '4px' }}>{st.label}</p>
                <h3 style={{ fontSize: '26px', fontWeight: '700', color: st.color }}>{loading ? '...' : st.value}</h3>
              </div>
            </div>
          ))}
        </div>

        <div style={s.grid}>

          {/* Pending Requests */}
          <div className="card">
            <h2 style={s.cardTitle}>⏳ Pending Appointment Requests</h2>
            {loading ? <p style={s.empty}>Loading...</p>
              : pending.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                  <p style={{ fontSize: '36px', marginBottom: '8px' }}>🎉</p>
                  <p style={s.empty}>No pending requests.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {pending.map((apt) => (
                    <div key={apt.id} style={s.reqCard}>
                      <div style={s.reqAvatar}>{(apt.patient_name || 'P').charAt(0)}</div>
                      <div style={{ flex: 1 }}>
                        <p style={s.reqName}>{apt.patient_name || 'Patient'}</p>
                        <p style={s.reqMeta}>📅 {formatDate(apt.appointment_date)} &nbsp; ⏰ {apt.appointment_time}</p>
                        {apt.reason && <p style={s.reqReason}>📝 {apt.reason}</p>}
                        <p style={s.reqTime}>Requested: {new Date(apt.created_at).toLocaleString()}</p>
                      </div>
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
                    </div>
                  ))}
                </div>
              )}
          </div>

          {/* All Appointments */}
          <div className="card">
            <h2 style={s.cardTitle}>📋 All Appointments</h2>
            {loading ? <p style={s.empty}>Loading...</p>
              : appointments.length === 0 ? <p style={s.empty}>No appointments yet.</p>
              : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {appointments.map((apt) => (
                    <div key={apt.id} style={s.aptRow}>
                      <div style={s.aptAvatar}>{(apt.patient_name || 'P').charAt(0)}</div>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text)', marginBottom: '2px' }}>{apt.patient_name || 'Patient'}</p>
                        <p style={{ fontSize: '12px', color: 'var(--gray-dark)' }}>📅 {formatDate(apt.appointment_date)} · ⏰ {apt.appointment_time}</p>
                        {apt.reason && <p style={{ fontSize: '12px', color: 'var(--gray-dark)', fontStyle: 'italic' }}>📝 {apt.reason}</p>}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: '20px', display: 'inline-block', ...(statusColors[apt.status] || statusColors.pending) }}>
                          {apt.status?.charAt(0).toUpperCase() + apt.status?.slice(1)}
                        </span>
                        {apt.status === 'confirmed' && (
                          <div style={{ marginTop: '6px' }}>
                            <button
                              style={{ fontSize: '11px', padding: '4px 10px', background: '#276749', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                              onClick={() => handleAction(apt.id, 'completed', apt.patient_name)}
                              disabled={actionId === apt.id}
                            >
                              Mark Complete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
          </div>

        </div>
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
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', marginBottom: '28px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' },
  cardTitle: { fontSize: '17px', fontWeight: '600', color: 'var(--text)', marginBottom: '16px' },
  empty: { fontSize: '14px', color: 'var(--gray-dark)', textAlign: 'center', padding: '16px 0' },
  toast: { position: 'fixed', top: '24px', right: '24px', zIndex: 9999, background: 'white', border: '1px solid #9ae6b4', borderLeft: '5px solid #38a169', borderRadius: '10px', padding: '14px 20px', fontSize: '14px', color: '#276749', fontWeight: '500', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', display: 'flex', alignItems: 'center', gap: '12px', maxWidth: '420px' },
  toastClose: { background: 'none', border: 'none', cursor: 'pointer', color: '#a0aec0', fontSize: '16px', marginLeft: 'auto' },
  notifBtn: { display: 'flex', alignItems: 'center', gap: '8px', background: '#fffbeb', border: '1.5px solid #f6e05e', color: '#744210', padding: '10px 18px', borderRadius: '10px', textDecoration: 'none', fontWeight: '500', position: 'relative' },
  notifBadge: { position: 'absolute', top: '-8px', right: '-8px', minWidth: '20px', height: '20px', borderRadius: '10px', background: '#c53030', color: 'white', fontSize: '11px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 5px' },
  liveAlert: { display: 'flex', alignItems: 'center', gap: '16px', padding: '18px 24px', background: 'linear-gradient(135deg,#fff5f5,#fed7d7)', border: '2px solid #fc8181', borderRadius: '14px', marginBottom: '16px', boxShadow: '0 4px 20px rgba(229,62,62,0.2)', animation: 'livePulse 1.5s infinite' },
  liveAcceptBtn: { padding: '10px 20px', background: 'linear-gradient(135deg,#38a169,#276749)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 2px 8px rgba(56,161,105,0.4)' },
  liveDeclineBtn: { padding: '10px 20px', background: 'none', color: '#c53030', border: '1.5px solid #feb2b2', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  verifyAlert: { position: 'fixed', top: '20px', right: '20px', zIndex: 9999, background: 'white', borderLeft: '5px solid #e53e3e', border: '1.5px solid #fc8181', borderRadius: '12px', padding: '16px 18px', display: 'flex', alignItems: 'center', gap: '12px', maxWidth: '420px', boxShadow: '0 8px 32px rgba(229,62,62,0.2)', animation: 'alertBlink 2s ease infinite' },
  verifyAlertDot: { width: '12px', height: '12px', borderRadius: '50%', background: '#e53e3e', flexShrink: 0, animation: 'dotBlink 1s infinite' },
  verifyAlertTitle: { fontSize: '13px', fontWeight: '700', color: '#c53030', marginBottom: '3px' },
  verifyAlertDesc: { fontSize: '12px', color: '#718096', lineHeight: '1.5' },
  verifyAlertBtn: { background: '#e53e3e', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 14px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', flexShrink: 0, whiteSpace: 'nowrap' },
  verifyAlertClose: { background: 'none', border: 'none', fontSize: '16px', cursor: 'pointer', color: '#a0aec0', flexShrink: 0 },
  reqAvatar: { width: '44px', height: '44px', borderRadius: '50%', background: '#d69e2e', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: '700', flexShrink: 0 },
  reqName: { fontSize: '15px', fontWeight: '600', color: 'var(--text)', marginBottom: '4px' },
  reqMeta: { fontSize: '13px', color: 'var(--text)', marginBottom: '2px' },
  reqReason: { fontSize: '12px', color: 'var(--gray-dark)', fontStyle: 'italic', marginBottom: '2px' },
  reqTime: { fontSize: '11px', color: '#a0aec0' },
  reqActions: { display: 'flex', flexDirection: 'column', gap: '6px', flexShrink: 0 },
  aptRow: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'var(--background)', borderRadius: '8px', border: '1px solid var(--gray-light)' },
  aptAvatar: { width: '38px', height: '38px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: '700', flexShrink: 0 },
};

export default DoctorDashboard;
