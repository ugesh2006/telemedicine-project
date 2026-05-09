import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { getDoctors, getUser, requestLiveSession, getLiveSessionStatus } from '../services/api';

const LiveMeeting = () => {
  const navigate = useNavigate();
  const user = getUser();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(null);
  const [session, setSession] = useState(null); // { sessionId, roomId, doctorName }
  const [visible, setVisible] = useState(false);
  const pollRef = useRef(null);

  useEffect(() => {
    getDoctors().then(setDoctors).catch(() => {}).finally(() => setLoading(false));
    setTimeout(() => setVisible(true), 100);
    return () => clearInterval(pollRef.current);
  }, []);

  const handleJoin = async (doc) => {
    setRequesting(doc.id);
    try {
      const res = await requestLiveSession(doc.user_id);
      setSession({ sessionId: res.sessionId, roomId: res.roomId, doctorName: doc.full_name, doctorId: doc.id });
      // Start polling for acceptance
      pollRef.current = setInterval(async () => {
        try {
          const status = await getLiveSessionStatus(res.sessionId);
          if (status.status === 'active') {
            clearInterval(pollRef.current);
            navigate(`/consultation?sessionId=${res.sessionId}&roomId=${res.roomId}&doctorName=${encodeURIComponent(doc.full_name)}`);
          } else if (status.status === 'declined' || status.status === 'ended') {
            clearInterval(pollRef.current);
            setSession(null);
            setRequesting(null);
            alert('❌ Doctor declined or is unavailable. Please try another doctor.');
          }
        } catch {}
      }, 3000);
    } catch (err) {
      alert(err.message || 'Failed to send request.');
      setRequesting(null);
    }
  };

  const handleCancel = () => {
    clearInterval(pollRef.current);
    setSession(null);
    setRequesting(null);
  };

  return (
    <div style={s.container}>
      <Sidebar role={user?.role || 'patient'} />
      <main style={s.main}>
        <style>{`
          @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
          @keyframes fadeUp { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
          @keyframes spin { to{transform:rotate(360deg)} }
          @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.05)} }
          .doc-card:hover { transform:translateY(-5px) !important; box-shadow:0 16px 40px rgba(0,0,0,0.13) !important; }
        `}</style>

        {/* Waiting overlay */}
        {session && (
          <div style={s.overlay}>
            <div style={s.waitingBox}>
              <div style={{ fontSize: '56px', marginBottom: '16px', animation: 'pulse 1.5s infinite' }}>🎥</div>
              <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#1a202c', marginBottom: '8px' }}>Waiting for Doctor...</h2>
              <p style={{ fontSize: '15px', color: '#4a5568', marginBottom: '24px' }}>
                Your request has been sent to <strong>{session.doctorName}</strong>.<br />
                Please wait while the doctor accepts your request.
              </p>
              <div style={s.spinner} />
              <p style={{ fontSize: '13px', color: '#718096', margin: '20px 0 24px' }}>Checking every 3 seconds...</p>
              <button style={s.cancelBtn} onClick={handleCancel}>✕ Cancel Request</button>
            </div>
          </div>
        )}

        {/* Header */}
        <div style={{ ...s.header, opacity: visible ? 1 : 0, transition: 'all 0.5s ease' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
              <span style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#e53e3e', display: 'inline-block', animation: 'blink 1.2s infinite', boxShadow: '0 0 0 4px rgba(229,62,62,0.2)' }} />
              <h1 style={s.title}>Live Doctor Consultations</h1>
            </div>
            <p style={s.sub}>Click "Join Live" to send a request — the doctor will accept and you'll both enter the meeting</p>
          </div>
          <div style={s.onlineBadge}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38a169', display: 'inline-block', animation: 'blink 1.5s infinite' }} />
            {loading ? '...' : `${doctors.length} Doctors Online`}
          </div>
        </div>

        {/* Stats */}
        <div style={{ ...s.statsBar, opacity: visible ? 1 : 0, transition: 'all 0.5s ease 0.15s' }}>
          {[
            { label: 'Available Now',       value: doctors.length, color: '#38a169', emoji: '🟢' },
            { label: 'Avg. Wait Time',      value: '< 2 min',      color: '#2b6cb0', emoji: '⚡' },
            { label: 'Consultations Today', value: '24+',          color: '#805ad5', emoji: '📊' },
            { label: 'Patient Rating',      value: '4.9 ⭐',       color: '#d69e2e', emoji: '🏆' },
          ].map((st) => (
            <div key={st.label} className="card" style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '16px 20px' }}>
              <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: st.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>{st.emoji}</div>
              <div>
                <p style={{ fontSize: '13px', color: 'var(--gray-dark)', marginBottom: '2px' }}>{st.label}</p>
                <p style={{ fontSize: '20px', fontWeight: '700', color: st.color }}>{loading ? '...' : st.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Doctors Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <p style={{ fontSize: '40px', marginBottom: '12px' }}>⏳</p>
            <p style={{ fontSize: '15px', color: 'var(--gray-dark)' }}>Loading available doctors...</p>
          </div>
        ) : (
          <div style={s.grid}>
            {doctors.map((doc, i) => (
              <div key={doc.id} className="doc-card" style={{ ...s.card, animation: visible ? `fadeUp 0.5s ease ${0.2 + i * 0.1}s both` : 'none', transition: 'transform 0.25s, box-shadow 0.25s' }}>
                <div style={s.liveTag}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#e53e3e', display: 'inline-block', animation: 'blink 1.2s infinite', marginRight: '5px' }} />
                  LIVE
                </div>
                <div style={{ position: 'relative', marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
                  <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: `hsl(${i * 55 % 360},60%,45%)`, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', fontWeight: '800', boxShadow: `0 4px 16px rgba(0,0,0,0.15)` }}>
                    {doc.full_name.replace('Dr. ', '').charAt(0)}
                  </div>
                  <div style={{ position: 'absolute', bottom: 2, right: 'calc(50% - 42px)', width: '16px', height: '16px', borderRadius: '50%', background: '#38a169', border: '2px solid white' }} />
                </div>
                <p style={s.docName}>{doc.full_name}</p>
                <span style={s.specialtyBadge}>{doc.specialty}</span>
                <div style={s.metaRow}>
                  <span style={s.metaItem}>⭐ {doc.rating}</span>
                  <span style={{ color: 'var(--gray-light)', fontSize: '16px' }}>•</span>
                  <span style={s.metaItem}>🕒 {doc.experience}</span>
                </div>
                <div style={s.slotsRow}>
                  {(doc.available_slots || '').split(',').slice(0, 3).map((slot) => (
                    <span key={slot} style={s.slotChip}>{slot.trim()}</span>
                  ))}
                </div>
                <button
                  style={{ ...s.joinBtn, opacity: requesting === doc.id ? 0.7 : 1 }}
                  onClick={() => handleJoin(doc)}
                  disabled={!!requesting}
                >
                  {requesting === doc.id ? '⏳ Sending Request...' : '🎥 Join Live Now'}
                </button>
                <button style={s.bookBtn} onClick={() => navigate('/book-appointment')}>
                  📅 Book Appointment
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

const s = {
  container: { display: 'flex', background: 'var(--background)', minHeight: '100vh' },
  main: { marginLeft: '260px', padding: '32px', width: 'calc(100% - 260px)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' },
  title: { fontSize: '28px', fontWeight: '700', color: 'var(--text)' },
  sub: { fontSize: '14px', color: 'var(--gray-dark)' },
  onlineBadge: { display: 'flex', alignItems: 'center', gap: '8px', background: '#f0fff4', color: '#276749', border: '1.5px solid #9ae6b4', padding: '10px 18px', borderRadius: '12px', fontSize: '14px', fontWeight: '700' },
  statsBar: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '28px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' },
  card: { background: 'white', borderRadius: '16px', padding: '24px 20px', textAlign: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.07)', border: '1px solid var(--gray-light)', position: 'relative' },
  liveTag: { position: 'absolute', top: '12px', right: '12px', background: '#fff5f5', color: '#e53e3e', fontSize: '10px', fontWeight: '800', padding: '3px 9px', borderRadius: '6px', border: '1px solid #fed7d7', display: 'flex', alignItems: 'center', letterSpacing: '0.5px' },
  docName: { fontSize: '16px', fontWeight: '700', color: 'var(--text)', marginBottom: '8px' },
  specialtyBadge: { display: 'inline-block', background: '#ebf8ff', color: '#2b6cb0', fontSize: '12px', fontWeight: '600', padding: '4px 12px', borderRadius: '12px', border: '1px solid #bee3f8', marginBottom: '12px' },
  metaRow: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginBottom: '14px' },
  metaItem: { fontSize: '13px', color: 'var(--gray-dark)', fontWeight: '600' },
  slotsRow: { display: 'flex', justifyContent: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' },
  slotChip: { fontSize: '11px', background: '#f0fff4', color: '#276749', padding: '3px 10px', borderRadius: '10px', fontWeight: '600', border: '1px solid #9ae6b4' },
  joinBtn: { width: '100%', padding: '11px', background: 'linear-gradient(135deg,#e53e3e,#c53030)', color: 'white', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 12px rgba(229,62,62,0.35)', marginBottom: '8px', transition: 'opacity 0.2s' },
  bookBtn: { width: '100%', padding: '9px', background: 'none', color: 'var(--primary)', border: '1.5px solid var(--primary)', borderRadius: '10px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' },
  waitingBox: { background: 'white', borderRadius: '20px', padding: '48px 40px', textAlign: 'center', maxWidth: '420px', width: '90%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' },
  spinner: { width: '44px', height: '44px', border: '4px solid #e2e8f0', borderTop: '4px solid #2b6cb0', borderRadius: '50%', animation: 'spin 0.9s linear infinite', margin: '0 auto' },
  cancelBtn: { background: '#fff5f5', color: '#c53030', border: '1.5px solid #feb2b2', padding: '10px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
};

export default LiveMeeting;
