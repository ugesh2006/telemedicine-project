import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { getUser, sendLiveMessage, getLiveMessages, getLiveSessionStatus, endLiveSession, submitConsultationReport, getAppointments } from '../services/api';

// ─── Post-Consultation Report Modal ──────────────────────
const ReportModal = ({ patientName, patientUserId, doctorName, duration, onSubmit, onLater }) => {
  const [form, setForm] = useState({ diagnosis: '', prescription: '', notes: '', followUp: '' });
  const [attachment, setAttachment] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.diagnosis.trim()) { alert('Please enter a diagnosis.'); return; }
    setSubmitting(true);
    try {
      const fd = new FormData();
      // Only append patientUserId if it's a real value
      if (patientUserId && patientUserId !== 'null') {
        fd.append('patientUserId', patientUserId);
      }
      fd.append('diagnosis', form.diagnosis.trim());
      fd.append('prescription', form.prescription.trim());
      const fullNotes = [form.notes, form.followUp ? `Follow-up: ${form.followUp}` : ''].filter(Boolean).join('\n');
      fd.append('notes', fullNotes);
      if (attachment) fd.append('attachment', attachment);

      const token = localStorage.getItem('token');
      const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${BASE}/records`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to submit report');

      setSubmitted(true);
      setTimeout(onSubmit, 2000);
    } catch (err) {
      alert('Error: ' + err.message);
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div style={rm.overlay}>
        <div style={rm.box}>
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <p style={{ fontSize: '56px', marginBottom: '16px' }}>✅</p>
            <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#276749', marginBottom: '8px' }}>Report Sent Successfully!</h2>
            <p style={{ fontSize: '14px', color: '#4a5568', lineHeight: '1.7' }}>
              The consultation report has been sent to <strong>{patientName}</strong>.<br />
              They can view and download it from their <strong>Medical Records</strong> page.
            </p>
            <div style={{ background: '#f0fff4', border: '1px solid #9ae6b4', borderRadius: '10px', padding: '12px 16px', marginTop: '16px' }}>
              <p style={{ fontSize: '13px', color: '#276749' }}>🔔 Patient has been notified via notification.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={rm.overlay}>
      <div style={rm.box}>
        <style>{`@keyframes slideUp { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }`}</style>

        {/* Header */}
        <div style={rm.header}>
          <div style={rm.headerLeft}>
            <p style={rm.headerTitle}>📋 Post-Consultation Report</p>
            <p style={rm.headerSub}>Patient: <strong>{patientName}</strong> · Duration: <strong>{duration}</strong></p>
          </div>
          <div style={rm.headerBadge}>🩺 {doctorName}</div>
        </div>

        <div style={rm.alert}>
          ⚠️ Please fill the consultation report before leaving. The patient needs this for their medical records.
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={rm.field}>
            <label style={rm.label}>🔍 Diagnosis *</label>
            <input
              className="input"
              type="text"
              placeholder="e.g. Common Cold, Hypertension, Viral Fever..."
              value={form.diagnosis}
              onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
              required
            />
          </div>

          <div style={rm.field}>
            <label style={rm.label}>💊 Prescription & Treatment</label>
            <textarea
              className="input"
              rows={3}
              placeholder="e.g. Paracetamol 500mg twice daily, Rest for 3 days, Steam inhalation..."
              value={form.prescription}
              onChange={(e) => setForm({ ...form, prescription: e.target.value })}
              style={{ resize: 'vertical' }}
            />
          </div>

          <div style={rm.field}>
            <label style={rm.label}>📝 Doctor's Notes</label>
            <textarea
              className="input"
              rows={2}
              placeholder="Additional observations, lifestyle advice, diet recommendations..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              style={{ resize: 'vertical' }}
            />
          </div>

          <div style={rm.field}>
            <label style={rm.label}>📅 Follow-up Recommendation</label>
            <input
              className="input"
              type="text"
              placeholder="e.g. Follow up in 1 week, No follow-up needed..."
              value={form.followUp}
              onChange={(e) => setForm({ ...form, followUp: e.target.value })}
            />
          </div>

          <div style={rm.field}>
            <label style={rm.label}>📎 Attach Report / Scan (Optional)</label>
            <div
              style={{ border: `2px dashed ${attachment ? '#38a169' : 'var(--gray-light)'}`, borderRadius: '10px', padding: '16px', textAlign: 'center', cursor: 'pointer', background: attachment ? '#f0fff4' : 'var(--background)' }}
              onClick={() => document.getElementById('report-attach').click()}
            >
              <input id="report-attach" type="file" style={{ display: 'none' }} accept="image/*,.pdf,.doc,.docx" onChange={(e) => setAttachment(e.target.files[0])} />
              {attachment ? (
                <p style={{ fontSize: '13px', color: '#276749', fontWeight: '600' }}>✅ {attachment.name}</p>
              ) : (
                <p style={{ fontSize: '13px', color: 'var(--gray-dark)' }}>📎 Click to attach scan, report or prescription image (JPG, PNG, PDF)</p>
              )}
            </div>
          </div>

          <div style={rm.actions}>
            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ flex: 2, padding: '14px', fontSize: '15px', fontWeight: '700' }}>
              {submitting ? '📤 Sending Report...' : '📤 Send Report to Patient'}
            </button>
            <button type="button" className="btn btn-outline" onClick={onLater} style={{ flex: 1, padding: '14px', fontSize: '14px', color: '#718096' }}>
              ⏰ Remind Me Later
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const rm = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, backdropFilter: 'blur(4px)' },
  box: { background: 'white', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '580px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 64px rgba(0,0,0,0.3)', animation: 'slideUp 0.4s ease' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid var(--gray-light)' },
  headerLeft: {},
  headerTitle: { fontSize: '18px', fontWeight: '700', color: 'var(--text)', marginBottom: '4px' },
  headerSub: { fontSize: '13px', color: 'var(--gray-dark)' },
  headerBadge: { background: '#ebf8ff', color: '#2b6cb0', fontSize: '13px', fontWeight: '600', padding: '6px 14px', borderRadius: '20px', flexShrink: 0 },
  alert: { background: '#fffbeb', border: '1px solid #f6e05e', color: '#744210', fontSize: '13px', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '700', color: 'var(--text)' },
  actions: { display: 'flex', gap: '12px', marginTop: '8px' },
};

// ─── Main Consultation ────────────────────────────────────
const Consultation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();

  const params    = new URLSearchParams(location.search);
  const sessionId = params.get('sessionId');
  const otherName = params.get('doctorName') || params.get('patientName') || 'Doctor';
  const role      = params.get('role') || user?.role || 'patient';
  const urlPatientId = params.get('patientId') || null;

  const [messages, setMessages]         = useState([]);
  const [input, setInput]               = useState('');
  const [sending, setSending]           = useState(false);
  const [isMuted, setIsMuted]           = useState(false);
  const [isVideoOn, setIsVideoOn]       = useState(true);
  const [seconds, setSeconds]           = useState(0);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [showReport, setShowReport]     = useState(false);
  const [patientInfo, setPatientInfo]   = useState({ name: otherName, userId: urlPatientId });
  const [camError, setCamError]         = useState('');

  const bottomRef  = useRef(null);
  const pollRef    = useRef(null);
  const timerRef   = useRef(null);
  const localVideo = useRef(null);
  const streamRef  = useRef(null);

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((stream) => {
        streamRef.current = stream;
        if (localVideo.current) localVideo.current.srcObject = stream;
      })
      .catch((err) => {
        setCamError('Camera/mic access denied. Please allow permissions.');
        console.warn('Camera error:', err.message);
      });
    return () => { if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop()); };
  }, []);

  useEffect(() => {
    if (streamRef.current) streamRef.current.getAudioTracks().forEach((t) => { t.enabled = !isMuted; });
  }, [isMuted]);

  useEffect(() => {
    if (streamRef.current) streamRef.current.getVideoTracks().forEach((t) => { t.enabled = isVideoOn; });
  }, [isVideoOn]);

  useEffect(() => {
    if (!sessionId) return;
    const loadMsgs = () => getLiveMessages(sessionId).then(setMessages).catch(() => {});
    loadMsgs();
    pollRef.current = setInterval(() => {
      loadMsgs();
      getLiveSessionStatus(sessionId).then((s) => {
        if (s.status === 'ended') {
          clearInterval(pollRef.current);
          clearInterval(timerRef.current);
          setSessionEnded(true);
        }
      }).catch(() => {});
    }, 3000);
    timerRef.current = setInterval(() => setSeconds((p) => p + 1), 1000);
    return () => { clearInterval(pollRef.current); clearInterval(timerRef.current); };
  }, [sessionId]);

  // Get patient userId for report - fetch directly from appointments
  useEffect(() => {
    if (role !== 'doctor') return;
    getAppointments().then((apts) => {
      if (apts && apts.length > 0) {
        // Pick the most recent appointment
        const apt = apts[0];
        setPatientInfo({
          name: apt.patient_name || otherName,
          userId: apt.patient_user_id,
        });
      }
    }).catch(() => {});
  }, [role]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const handleSend = async () => {
    if (!input.trim() || sending || !sessionId) return;
    const text = input.trim();
    setInput('');
    setSending(true);
    setMessages((prev) => [...prev, { id: `opt_${Date.now()}`, sender_id: user.id, sender_name: user.fullName, message: text, created_at: new Date().toISOString() }]);
    try { await sendLiveMessage(sessionId, text); } catch {}
    setSending(false);
  };

  const handleEnd = async () => {
    if (!window.confirm('End this consultation?')) return;
    clearInterval(pollRef.current);
    clearInterval(timerRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    if (sessionId) await endLiveSession(sessionId).catch(() => {});
    if (role === 'doctor') {
      setSessionEnded(true);
      setShowReport(true); // Show report modal for doctor
    } else {
      navigate('/patient/dashboard');
    }
  };

  // Session ended — patient view
  if (sessionEnded && role !== 'doctor') {
    return (
      <div style={s.container}>
        <Sidebar role={role} />
        <main style={s.main}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh', flexDirection: 'column', gap: '16px' }}>
            <p style={{ fontSize: '56px' }}>👋</p>
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'white' }}>Consultation Ended</h2>
            <p style={{ fontSize: '15px', color: '#a0aec0' }}>Duration: {formatTime(seconds)}</p>
            <p style={{ fontSize: '13px', color: '#90cdf4' }}>📋 Your doctor will send a consultation report shortly. Check Medical Records.</p>
            <button className="btn btn-primary" onClick={() => navigate('/patient/dashboard')}>Back to Dashboard</button>
          </div>
        </main>
      </div>
    );
  }

  // Session ended — doctor sees report modal
  if (sessionEnded && role === 'doctor' && showReport) {
    return (
      <div style={s.container}>
        <Sidebar role="doctor" />
        <main style={s.main}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh', flexDirection: 'column', gap: '12px' }}>
            <p style={{ fontSize: '48px' }}>🏁</p>
            <h2 style={{ fontSize: '22px', fontWeight: '700', color: 'white' }}>Consultation Ended</h2>
            <p style={{ fontSize: '14px', color: '#a0aec0' }}>Duration: {formatTime(seconds)}</p>
          </div>
          <ReportModal
            patientName={patientInfo.name}
            patientUserId={patientInfo.userId}
            doctorName={user?.fullName || 'Doctor'}
            duration={formatTime(seconds)}
            onSubmit={() => navigate('/doctor/dashboard')}
            onLater={() => navigate('/doctor/dashboard')}
          />
        </main>
      </div>
    );
  }

  return (
    <div style={s.container}>
      <Sidebar role={role} />
      <main style={s.main}>
        <style>{`@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }`}</style>

        <div style={s.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#e53e3e', display: 'inline-block', animation: 'blink 1.2s infinite' }} />
            <h1 style={s.title}>Live Consultation</h1>
            <span style={s.liveBadge}>🔴 LIVE</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={s.timer}>⏱ {formatTime(seconds)}</div>
            <button style={s.endBtn} onClick={handleEnd}>📵 End Call</button>
          </div>
        </div>

        {camError && (
          <div style={{ background: '#fff5f5', border: '1px solid #feb2b2', color: '#c53030', padding: '10px 16px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' }}>
            ⚠️ {camError}
          </div>
        )}

        <div style={s.content}>
          <div style={s.videoSection}>
            <div style={s.mainVideo}>
              <div style={s.videoPlaceholder}>
                <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: 'linear-gradient(135deg,#2b6cb0,#4299e1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px', fontWeight: '800', color: 'white', marginBottom: '14px', boxShadow: '0 8px 24px rgba(66,153,225,0.4)' }}>
                  {otherName.replace('Dr. ', '').charAt(0)}
                </div>
                <p style={{ color: 'white', fontSize: '20px', fontWeight: '600' }}>{otherName}</p>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginTop: '6px' }}>Connected</p>
              </div>
            </div>

            <div style={s.selfVideo}>
              {isVideoOn ? (
                <video ref={localVideo} autoPlay muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)', display: 'block' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', background: '#1a202c', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <p style={{ fontSize: '22px' }}>📷</p>
                  <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', marginTop: '4px' }}>Camera Off</p>
                </div>
              )}
              <div style={{ position: 'absolute', bottom: '6px', left: '8px', color: 'white', fontSize: '11px', fontWeight: '600', textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}>You</div>
              {isMuted && <div style={{ position: 'absolute', top: '6px', right: '6px', background: '#e53e3e', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>🔇</div>}
            </div>

            <div style={s.controls}>
              <button style={{ ...s.controlBtn, background: isMuted ? '#e53e3e' : 'rgba(255,255,255,0.92)' }} onClick={() => setIsMuted(!isMuted)}>
                <svg style={{ width: '22px', height: '22px', color: isMuted ? 'white' : '#2d3748' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMuted ? 'M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2' : 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z'} />
                </svg>
              </button>
              <button style={{ ...s.controlBtn, background: isVideoOn ? 'rgba(255,255,255,0.92)' : '#e53e3e' }} onClick={() => setIsVideoOn(!isVideoOn)}>
                <svg style={{ width: '22px', height: '22px', color: isVideoOn ? '#2d3748' : 'white' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </button>
              <button style={{ ...s.controlBtn, background: '#e53e3e' }} onClick={handleEnd}>
                <svg style={{ width: '22px', height: '22px', color: 'white' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.517l2.257-1.128a1 1 0 00.502-1.21L9.228 3.683A1 1 0 008.279 3H5z" />
                </svg>
              </button>
            </div>
          </div>

          <div style={s.chatSection}>
            <div style={s.chatHeader}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text)' }}>💬 Live Chat</h3>
              <span style={{ fontSize: '12px', color: '#38a169', fontWeight: '600', background: '#f0fff4', padding: '3px 10px', borderRadius: '10px', border: '1px solid #9ae6b4' }}>
                {sessionId ? '🟢 Connected' : '⚪ Demo'}
              </span>
            </div>
            <div style={s.messages}>
              {messages.length === 0 && (
                <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--gray-dark)' }}>
                  <p style={{ fontSize: '28px', marginBottom: '8px' }}>👋</p>
                  <p style={{ fontSize: '13px' }}>Say hello to start!</p>
                </div>
              )}
              {messages.map((msg, i) => {
                const isMe = Number(msg.sender_id) === Number(user?.id);
                return (
                  <div key={msg.id || i} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', marginBottom: '10px' }}>
                    <div style={{ maxWidth: '80%' }}>
                      {!isMe && <p style={{ fontSize: '11px', color: 'var(--gray-dark)', marginBottom: '3px', paddingLeft: '4px' }}>{msg.sender_name}</p>}
                      <div style={{ padding: '10px 14px', borderRadius: isMe ? '16px 16px 4px 16px' : '4px 16px 16px 16px', background: isMe ? 'var(--primary)' : 'white', color: isMe ? 'white' : 'var(--text)', fontSize: '14px', lineHeight: '1.5', border: isMe ? 'none' : '1px solid var(--gray-light)', opacity: String(msg.id).startsWith('opt_') ? 0.7 : 1 }}>
                        {msg.message}
                      </div>
                      <p style={{ fontSize: '10px', color: '#a0aec0', marginTop: '3px', textAlign: isMe ? 'right' : 'left' }}>
                        {new Date(msg.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>
            <div style={s.inputRow}>
              <input className="input" type="text" placeholder="Type a message..." value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()} style={{ flex: 1 }} autoFocus />
              <button className="btn btn-primary" onClick={handleSend} disabled={sending || !input.trim()} style={{ width: '44px', height: '44px', padding: 0, fontSize: '18px', flexShrink: 0 }}>➤</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const s = {
  container:   { display: 'flex', background: '#0f1117', minHeight: '100vh' },
  main:        { marginLeft: '260px', padding: '24px', width: 'calc(100% - 260px)' },
  header:      { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  title:       { fontSize: '22px', fontWeight: '700', color: 'white' },
  liveBadge:   { background: '#e53e3e', color: 'white', fontSize: '11px', fontWeight: '800', padding: '3px 10px', borderRadius: '6px', letterSpacing: '0.5px' },
  timer:       { fontSize: '16px', fontWeight: '700', color: '#90cdf4', background: 'rgba(255,255,255,0.1)', padding: '8px 16px', borderRadius: '8px' },
  endBtn:      { background: '#e53e3e', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '10px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 12px rgba(229,62,62,0.4)' },
  content:     { display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', height: 'calc(100vh - 120px)' },
  videoSection:{ position: 'relative', borderRadius: '16px', overflow: 'hidden' },
  mainVideo:   { background: '#1a202c', borderRadius: '16px', height: '100%', minHeight: '400px' },
  videoPlaceholder: { width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
  selfVideo:   { position: 'absolute', bottom: '90px', right: '16px', width: '180px', height: '135px', background: '#2d3748', borderRadius: '12px', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.25)', boxShadow: '0 4px 16px rgba(0,0,0,0.5)' },
  controls:    { position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '16px' },
  controlBtn:  { width: '52px', height: '52px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.4)', transition: 'transform 0.2s' },
  chatSection: { background: 'white', borderRadius: '16px', display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  chatHeader:  { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--gray-light)' },
  messages:    { flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column' },
  inputRow:    { display: 'flex', gap: '8px', padding: '14px 16px', borderTop: '1px solid var(--gray-light)' },
};

export default Consultation;
