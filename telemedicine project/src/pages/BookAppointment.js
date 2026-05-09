import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { getDoctors, bookAppointment, getAppointments, cancelAppointment, getUser } from '../services/api';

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

// ─── Toast ────────────────────────────────────────────────
const Toast = ({ booking, onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 7000); return () => clearTimeout(t); }, [onClose]);
  return (
    <div style={ts.wrap}>
      <span style={{ fontSize: '26px' }}>✅</span>
      <div style={{ flex: 1 }}>
        <p style={ts.title}>Appointment Booked Successfully!</p>
        <p style={ts.line}>👨⚕️ <strong>{booking.doctorName}</strong> — {booking.specialty}</p>
        <p style={ts.line}>📅 <strong>{booking.date}</strong> &nbsp; ⏰ <strong>{booking.time}</strong></p>
        {booking.reason && <p style={ts.line}>📝 {booking.reason}</p>}
        <p style={{ fontSize: '12px', color: '#718096', marginTop: '6px' }}>Status: <span style={{ color: '#d69e2e', fontWeight: '600' }}>⏳ Pending Confirmation</span></p>
      </div>
      <button style={ts.close} onClick={onClose}>✕</button>
    </div>
  );
};
const ts = {
  wrap: { position: 'fixed', bottom: '28px', right: '28px', zIndex: 9999, background: 'white', borderLeft: '5px solid #38a169', borderRadius: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.2)', padding: '18px 20px', display: 'flex', gap: '14px', alignItems: 'flex-start', minWidth: '320px', maxWidth: '400px' },
  title: { fontSize: '15px', fontWeight: '700', color: '#276749', marginBottom: '8px' },
  line: { fontSize: '13px', color: '#2d3748', marginBottom: '4px' },
  close: { background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#a0aec0', flexShrink: 0 },
};

// ─── Search Animation ─────────────────────────────────────
const SearchAnimation = ({ onDone }) => {
  const [step, setStep] = useState(0);
  // step 0: magnifying glass scanning
  // step 1: "Found X doctors"
  useEffect(() => {
    const t1 = setTimeout(() => setStep(1), 1800);
    const t2 = setTimeout(() => onDone(), 2600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);

  return (
    <div style={sa.overlay}>
      <style>{`
        @keyframes scanMove { 0%{transform:translate(-40px,-40px) rotate(-15deg)} 50%{transform:translate(40px,20px) rotate(10deg)} 100%{transform:translate(-10px,40px) rotate(-5deg)} }
        @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.12)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes ripple { 0%{transform:scale(0.8);opacity:1} 100%{transform:scale(2.2);opacity:0} }
      `}</style>
      <div style={sa.box}>
        {/* Ripple rings */}
        <div style={sa.ripple1} />
        <div style={sa.ripple2} />

        {/* Magnifying glass */}
        <div style={{ ...sa.glassWrap, animation: step === 0 ? 'scanMove 1.6s ease-in-out infinite' : 'pulse 0.4s ease' }}>
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#2b6cb0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>

        {step === 0 && (
          <div style={sa.text}>
            <p style={sa.title}>Searching for Doctors...</p>
            <div style={sa.dots}>
              <span style={{ ...sa.dot, animationDelay: '0s' }} />
              <span style={{ ...sa.dot, animationDelay: '0.2s' }} />
              <span style={{ ...sa.dot, animationDelay: '0.4s' }} />
            </div>
          </div>
        )}

        {step === 1 && (
          <div style={{ ...sa.text, animation: 'fadeUp 0.4s ease' }}>
            <p style={{ ...sa.title, color: '#276749' }}>✅ Doctors Found!</p>
            <p style={sa.sub}>Showing available doctors near you</p>
          </div>
        )}
      </div>
    </div>
  );
};

const sa = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(235,248,255,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, backdropFilter: 'blur(4px)' },
  box: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', position: 'relative' },
  ripple1: { position: 'absolute', width: '160px', height: '160px', borderRadius: '50%', border: '3px solid #90cdf4', animation: 'ripple 1.6s ease-out infinite' },
  ripple2: { position: 'absolute', width: '160px', height: '160px', borderRadius: '50%', border: '3px solid #90cdf4', animation: 'ripple 1.6s ease-out 0.5s infinite' },
  glassWrap: { zIndex: 1 },
  text: { textAlign: 'center', zIndex: 1 },
  title: { fontSize: '20px', fontWeight: '700', color: '#2b6cb0', marginBottom: '12px' },
  sub: { fontSize: '14px', color: '#4a5568' },
  dots: { display: 'flex', gap: '8px', justifyContent: 'center' },
  dot: { width: '10px', height: '10px', borderRadius: '50%', background: '#2b6cb0', display: 'inline-block', animation: 'pulse 0.8s ease infinite' },
};

// ─── Main ─────────────────────────────────────────────────
const BookAppointment = () => {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [form, setForm] = useState({ date: '', time: '', reason: '' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);
  const [tab, setTab] = useState('myappointments');
  const [searching, setSearching] = useState(false);
  const [doctorsVisible, setDoctorsVisible] = useState(false);
  const user = getUser();

  useEffect(() => {
    getDoctors().then(setDoctors).catch(() => {});
    getAppointments().then(setAppointments).catch(() => {});
  }, []);

  const handleFindDoctors = () => {
    setTab('book');
    setDoctorsVisible(false);
    setSearching(true);
  };

  const onSearchDone = () => {
    setSearching(false);
    setDoctorsVisible(true);
  };

  const specialties = [...new Set(doctors.map((d) => d.specialty))];
  const filtered = doctors.filter((d) => {
    const ms = d.full_name.toLowerCase().includes(search.toLowerCase());
    const msp = specialty ? d.specialty === specialty : true;
    return ms && msp;
  });

  const handleBook = async () => {
    if (!form.date || !form.time) { setError('Please select a date and time slot.'); return; }
    setLoading(true); setError('');
    try {
      const res = await bookAppointment({ doctorId: selectedDoctor.id, appointmentDate: form.date, appointmentTime: form.time, reason: form.reason });
      setToast({ doctorName: res.doctorName || selectedDoctor.full_name, specialty: selectedDoctor.specialty, date: form.date, time: form.time, reason: form.reason });
      const updated = await getAppointments().catch(() => appointments);
      setAppointments(updated);
      setSelectedDoctor(null);
      setForm({ date: '', time: '', reason: '' });
      setTab('myappointments');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    setCancellingId(id);
    try {
      await cancelAppointment(id);
      setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status: 'cancelled' } : a));
    } catch (err) { alert(err.message); }
    finally { setCancellingId(null); }
  };

  const DEFAULT_SLOTS = ['9:00 AM','10:00 AM','11:00 AM','12:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM'];
  const slots = selectedDoctor
    ? (() => { const raw = (selectedDoctor.available_slots || '').split(',').map((s) => s.trim()).filter(Boolean); return raw.length > 0 ? raw : DEFAULT_SLOTS; })()
    : [];

  return (
    <div style={s.container}>
      <Sidebar role={user?.role || 'patient'} />
      <main style={s.main}>
        <style>{`
          @keyframes cardIn { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
          @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.12)} }
        `}</style>

        {toast && <Toast booking={toast} onClose={() => setToast(null)} />}
        {searching && <SearchAnimation onDone={onSearchDone} />}

        <div style={s.pageHeader}>
          <h1 style={s.title}>Appointments</h1>
          <div style={s.pageTabs}>
            <button
              style={{ ...s.pageTab, ...(tab === 'book' ? s.pageTabActive : {}) }}
              onClick={handleFindDoctors}
            >
              🔍 Find & Book Doctor
            </button>
            <button
              style={{ ...s.pageTab, ...(tab === 'myappointments' ? s.pageTabActive : {}) }}
              onClick={() => setTab('myappointments')}
            >
              📋 My Appointments {appointments.length > 0 && <span style={s.badge}>{appointments.length}</span>}
            </button>
          </div>
        </div>

        {/* ── BOOK TAB ── */}
        {tab === 'book' && doctorsVisible && (
          <>
            {/* Search bar */}
            <div style={s.searchBar}>
              <div style={s.searchWrap}>
                <svg style={s.searchIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="8" strokeWidth="2" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" strokeWidth="2" />
                </svg>
                <input
                  type="text"
                  placeholder="Search by doctor name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={s.searchInput}
                />
              </div>
              <select className="input" style={{ maxWidth: '220px' }} value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
                <option value="">All Specialties</option>
                {specialties.map((sp) => <option key={sp}>{sp}</option>)}
              </select>
              <div style={s.resultCount}>
                {filtered.length} doctor{filtered.length !== 1 ? 's' : ''} found
              </div>
            </div>

            {/* Doctor Cards */}
            {filtered.length === 0 ? (
              <div style={s.emptySearch}>
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#a0aec0" strokeWidth="1.5">
                  <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <p style={{ fontSize: '16px', color: 'var(--gray-dark)', marginTop: '16px' }}>No doctors found matching your search.</p>
              </div>
            ) : (
              <div style={s.doctorGrid}>
                {filtered.map((doctor, i) => (
                  <div
                    key={doctor.id}
                    className="card"
                    style={{ ...s.doctorCard, animation: `cardIn 0.4s ease ${i * 0.08}s both` }}
                  >
                    {/* Doctor Avatar */}
                    <div style={s.docAvatarWrap}>
                      <div style={s.docAvatar}>{doctor.full_name.replace('Dr. ', '').charAt(0)}</div>
                      <div style={s.onlineDot} />
                    </div>
                    <h3 style={s.dName}>{doctor.full_name}</h3>
                    <p style={s.dSpec}>{doctor.specialty}</p>
                    {doctor.qualification && <p style={s.dQual}>{doctor.qualification}</p>}
                    <div style={s.dMeta}>
                      <span style={s.metaChip}>⭐ {doctor.rating}</span>
                      <span style={s.metaChip}>🩺 {doctor.experience}</span>
                    </div>
                    <div style={{ marginBottom: '16px' }}>
                      <p style={s.slotsLabel}>🕐 Available Slots</p>
                      <div style={s.slotsList}>
                        {(() => {
                          const raw = (doctor.available_slots || '').split(',').map((sl) => sl.trim()).filter(Boolean);
                          const display = raw.length > 0 ? raw : ['9:00 AM','10:00 AM','11:00 AM','2:00 PM','3:00 PM','4:00 PM'];
                          return display.map((sl, idx) => <span key={idx} style={s.slotChip}>{sl}</span>);
                        })()}
                      </div>
                    </div>
                    <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => { setSelectedDoctor(doctor); setError(''); }}>
                      📅 Book Appointment
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ── MY APPOINTMENTS TAB ── */}
        {tab === 'myappointments' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '17px', fontWeight: '600', color: 'var(--text)' }}>My Booked Appointments</h2>
              <button className="btn btn-primary" style={{ fontSize: '13px', padding: '8px 16px' }} onClick={handleFindDoctors}>+ Book New</button>
            </div>
            {appointments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0' }}>
                <p style={{ fontSize: '48px', marginBottom: '12px' }}>📅</p>
                <p style={{ fontSize: '15px', color: 'var(--gray-dark)', marginBottom: '16px' }}>No appointments booked yet.</p>
                <button className="btn btn-primary" onClick={handleFindDoctors}>Book Your First Appointment</button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {appointments.map((apt) => (
                  <div key={apt.id} style={s.aptRow}>
                    <div style={s.aptAvatar}>{(apt.doctor_name || 'D').replace('Dr. ', '').charAt(0)}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text)', marginBottom: '2px' }}>{apt.doctor_name}</p>
                      <p style={{ fontSize: '13px', color: 'var(--gray-dark)', marginBottom: '2px' }}>{apt.specialty}</p>
                      {apt.reason && <p style={{ fontSize: '12px', color: 'var(--gray-dark)', fontStyle: 'italic' }}>📝 {apt.reason}</p>}
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text)', marginBottom: '2px' }}>📅 {formatDate(apt.appointment_date)}</p>
                      <p style={{ fontSize: '13px', color: 'var(--gray-dark)', marginBottom: '6px' }}>⏰ {apt.appointment_time}</p>
                      <span style={{ fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: '20px', display: 'inline-block', ...(statusColors[apt.status] || statusColors.pending) }}>
                        {apt.status?.charAt(0).toUpperCase() + apt.status?.slice(1)}
                      </span>
                    </div>
                    {apt.status !== 'cancelled' && apt.status !== 'completed' && (
                      <button style={s.cancelBtn} onClick={() => handleCancel(apt.id)} disabled={cancellingId === apt.id}>
                        {cancellingId === apt.id ? '...' : 'Cancel'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Booking Modal ── */}
        {selectedDoctor && (
          <div style={s.overlay} onClick={() => setSelectedDoctor(null)}>
            <div className="card" style={s.modal} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text)', marginBottom: '4px' }}>Book with {selectedDoctor.full_name}</h2>
                  <p style={{ fontSize: '13px', color: 'var(--gray-dark)' }}>{selectedDoctor.specialty} · ⭐ {selectedDoctor.rating}</p>
                </div>
                <button style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }} onClick={() => setSelectedDoctor(null)}>✕</button>
              </div>
              <div style={s.fGroup}>
                <label style={s.label}>Select Date *</label>
                <input type="date" className="input" min={new Date().toISOString().split('T')[0]} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div style={s.fGroup}>
                <label style={s.label}>Select Time Slot *</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {slots.map((sl, i) => (
                    <button key={i} style={{ padding: '8px 14px', border: '1px solid var(--gray-light)', borderRadius: '8px', background: form.time === sl ? 'var(--primary)' : 'white', color: form.time === sl ? 'white' : 'var(--text)', fontSize: '13px', cursor: 'pointer' }} onClick={() => setForm({ ...form, time: sl })}>
                      {sl}
                    </button>
                  ))}
                </div>
              </div>
              <div style={s.fGroup}>
                <label style={s.label}>Reason for Visit</label>
                <textarea className="input" rows={3} placeholder="Describe your symptoms..." value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} style={{ resize: 'vertical' }} />
              </div>
              {error && <p style={{ fontSize: '13px', color: '#c0392b', background: '#fff0f0', padding: '10px', borderRadius: '8px', marginBottom: '12px' }}>⚠️ {error}</p>}
              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="btn btn-primary" onClick={handleBook} disabled={loading} style={{ flex: 1 }}>
                  {loading ? 'Booking...' : '✅ Confirm Booking'}
                </button>
                <button className="btn btn-outline" onClick={() => setSelectedDoctor(null)} style={{ flex: 1 }}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const s = {
  container: { display: 'flex', background: 'var(--background)', minHeight: '100vh' },
  main: { marginLeft: '260px', padding: '32px', width: 'calc(100% - 260px)' },
  pageHeader: { marginBottom: '24px' },
  title: { fontSize: '28px', fontWeight: '700', color: 'var(--text)', marginBottom: '16px' },
  pageTabs: { display: 'flex', border: '1px solid var(--gray-light)', borderRadius: '10px', overflow: 'hidden', width: 'fit-content' },
  pageTab: { padding: '10px 24px', border: 'none', background: 'var(--background)', fontSize: '14px', fontWeight: '600', cursor: 'pointer', color: 'var(--gray-dark)', display: 'flex', alignItems: 'center', gap: '6px' },
  pageTabActive: { background: 'var(--primary)', color: 'white' },
  badge: { background: 'white', color: 'var(--primary)', borderRadius: '20px', padding: '1px 7px', fontSize: '12px', fontWeight: '700' },

  searchBar: { display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap' },
  searchWrap: { display: 'flex', alignItems: 'center', gap: '10px', background: 'white', border: '2px solid var(--primary)', borderRadius: '12px', padding: '10px 16px', flex: 1, maxWidth: '360px', boxShadow: '0 2px 12px rgba(46,134,193,0.15)' },
  searchIcon: { width: '20px', height: '20px', color: 'var(--primary)', flexShrink: 0 },
  searchInput: { border: 'none', outline: 'none', fontSize: '14px', flex: 1, background: 'transparent', color: 'var(--text)' },
  resultCount: { fontSize: '13px', color: 'var(--gray-dark)', fontWeight: '500', background: 'white', padding: '8px 16px', borderRadius: '20px', border: '1px solid var(--gray-light)' },

  emptySearch: { textAlign: 'center', padding: '60px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' },

  doctorGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' },
  doctorCard: { textAlign: 'center', position: 'relative' },
  docAvatarWrap: { position: 'relative', width: '72px', margin: '0 auto 12px', display: 'inline-block' },
  docAvatar: { width: '72px', height: '72px', borderRadius: '50%', background: 'linear-gradient(135deg,#2b6cb0,#4299e1)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', fontWeight: '700' },
  onlineDot: { position: 'absolute', bottom: '4px', right: '4px', width: '14px', height: '14px', borderRadius: '50%', background: '#38a169', border: '2px solid white' },
  dName: { fontSize: '17px', fontWeight: '700', color: 'var(--text)', marginBottom: '4px' },
  dSpec: { fontSize: '13px', color: 'var(--primary)', fontWeight: '600', marginBottom: '4px' },
  dQual: { fontSize: '12px', color: 'var(--gray-dark)', marginBottom: '10px' },
  dMeta: { display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '14px' },
  metaChip: { background: 'var(--accent)', color: 'var(--primary)', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  slotsLabel: { fontSize: '12px', fontWeight: '700', color: 'var(--text)', marginBottom: '8px' },
  slotsList: { display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center' },
  slotChip: { padding: '4px 10px', background: '#f0fff4', color: '#276749', borderRadius: '6px', fontSize: '12px', fontWeight: '500', border: '1px solid #9ae6b4' },

  aptRow: { display: 'flex', alignItems: 'center', gap: '14px', padding: '16px', background: 'var(--background)', borderRadius: '10px', border: '1px solid var(--gray-light)' },
  aptAvatar: { width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: '700', flexShrink: 0 },
  cancelBtn: { padding: '7px 14px', background: 'none', border: '1px solid #feb2b2', color: '#c53030', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', flexShrink: 0 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' },
  fGroup: { marginBottom: '16px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text)', marginBottom: '6px' },
};

export default BookAppointment;
