import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { getProfile, updateProfile, changePassword, getAppointments, getUser, saveAuth } from '../services/api';

const Profile = () => {
  const user = getUser();
  const [profile, setProfile] = useState({ full_name: '', email: '', phone: '', role: '', created_at: '' });
  const [form, setForm] = useState({ fullName: '', phone: '', bloodGroup: '', bloodSugar: '', weight: '', height: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [saveErr, setSaveErr] = useState('');

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const [stats, setStats] = useState({ total: 0, completed: 0, upcoming: 0 });

  useEffect(() => {
    // Load profile from backend
    getProfile().then((data) => {
      setProfile(data);
      setForm({ fullName: data.full_name, phone: data.phone, bloodGroup: data.blood_group || '', bloodSugar: data.blood_sugar || '', weight: data.weight || '', height: data.height || '' });
    }).catch(() => {
      // fallback to localStorage
      if (user) {
        setProfile({ full_name: user.fullName, email: user.email, phone: user.phone, role: user.role });
        setForm({ fullName: user.fullName, phone: user.phone, bloodGroup: '', bloodSugar: '', weight: '', height: '' });
      }
    });

    // Load appointment stats
    getAppointments().then((apts) => {
      setStats({
        total: apts.length,
        completed: apts.filter((a) => a.status === 'completed').length,
        upcoming: apts.filter((a) => a.status === 'pending' || a.status === 'confirmed').length,
      });
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    if (!form.fullName || !form.phone) { setSaveErr('Name and phone are required.'); return; }
    setSaving(true); setSaveMsg(''); setSaveErr('');
    try {
      const fd = new FormData();
      fd.append('fullName', form.fullName);
      fd.append('phone', form.phone);
      fd.append('bloodGroup', form.bloodGroup);
      fd.append('bloodSugar', form.bloodSugar);
      fd.append('weight', form.weight);
      fd.append('height', form.height);
      await updateProfile(fd);

      // Update profile state
      setProfile((prev) => ({ ...prev, full_name: form.fullName, phone: form.phone }));

      // Update localStorage so it persists after re-login
      const token = localStorage.getItem('token');
      const updatedUser = { ...user, fullName: form.fullName, phone: form.phone };
      saveAuth(token, updatedUser);

      setSaveMsg('✅ Profile updated successfully!');
      setIsEditing(false);
      setTimeout(() => setSaveMsg(''), 4000);
    } catch (err) {
      setSaveErr(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm({ fullName: profile.full_name, phone: profile.phone });
    setIsEditing(false);
    setSaveErr('');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) { setPwErr('Passwords do not match.'); return; }
    if (pwForm.newPassword.length < 6) { setPwErr('Password must be at least 6 characters.'); return; }
    setPwSaving(true); setPwMsg(''); setPwErr('');
    try {
      await changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwMsg('✅ Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPw(false);
      setTimeout(() => setPwMsg(''), 4000);
    } catch (err) {
      setPwErr(err.message);
    } finally {
      setPwSaving(false);
    }
  };

  const roleColor = profile.role === 'doctor' ? '#2b6cb0' : profile.role === 'admin' ? '#805ad5' : '#38a169';
  const initial = (profile.full_name || user?.fullName || '?').charAt(0).toUpperCase();

  return (
    <div style={s.container}>
      <Sidebar role={user?.role || 'patient'} />
      <main style={s.main}>

        {/* Header */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>My Profile</h1>
            <p style={s.sub}>Manage your personal information</p>
          </div>
          {!isEditing ? (
            <button className="btn btn-primary" onClick={() => setIsEditing(true)}>✏️ Edit Profile</button>
          ) : (
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : '💾 Save Changes'}
              </button>
              <button className="btn btn-outline" onClick={handleCancel}>Cancel</button>
            </div>
          )}
        </div>

        {saveMsg && <div style={s.successBanner}>{saveMsg}</div>}
        {pwMsg  && <div style={s.successBanner}>{pwMsg}</div>}

        <div style={s.layout}>

          {/* ── Left: Profile Card ── */}
          <div className="card">
            {/* Avatar */}
            <div style={s.avatarSection}>
              <div style={{ ...s.avatar, background: roleColor }}>
                {initial}
              </div>
              <h2 style={s.profileName}>{profile.full_name || user?.fullName}</h2>
              <span style={{ ...s.roleBadge, background: roleColor }}>
                {profile.role === 'doctor' ? '👨⚕️ Doctor' : profile.role === 'admin' ? '⚙️ Admin' : '🏥 Patient'}
              </span>
              <p style={s.memberSince}>
                Member since {profile.created_at ? new Date(profile.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : '—'}
              </p>
            </div>

            <hr style={{ borderColor: 'var(--gray-light)', margin: '20px 0' }} />

            {/* Fields */}
            <div style={s.fieldsGrid}>
              <div style={s.field}>
                <label style={s.label}>Full Name</label>
                {isEditing ? (
                  <input className="input" type="text" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                ) : (
                  <p style={s.value}>{profile.full_name || user?.fullName || '—'}</p>
                )}
              </div>

              <div style={s.field}>
                <label style={s.label}>Email Address</label>
                <p style={s.value}>{profile.email || user?.email || '—'}</p>
                <p style={{ fontSize: '11px', color: '#a0aec0' }}>Email cannot be changed</p>
              </div>

              <div style={s.field}>
                <label style={s.label}>Phone Number</label>
                {isEditing ? (
                  <input className="input" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                ) : (
                  <p style={s.value}>{profile.phone || user?.phone || '—'}</p>
                )}
              </div>

              <div style={s.field}>
                <label style={s.label}>Role</label>
                <p style={{ ...s.value, color: roleColor, fontWeight: '600' }}>
                  {profile.role?.charAt(0).toUpperCase() + profile.role?.slice(1) || '—'}
                </p>
              </div>
            </div>

            {/* Health Info — only for patients */}
            {(profile.role === 'patient' || user?.role === 'patient') && (
              <>
                <hr style={{ borderColor: 'var(--gray-light)', margin: '20px 0 16px' }} />
                <p style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text)', marginBottom: '16px' }}>🩺 Health Information</p>
                {(!form.bloodGroup && !form.bloodSugar && !form.weight && !form.height && !isEditing) && (
                  <div style={s.healthAlert}>
                    ⚠️ Please fill in your health details: Blood Group, Blood Sugar, Weight and Height.
                  </div>
                )}
                <div style={s.fieldsGrid}>
                  <div style={s.field}>
                    <label style={s.label}>🩸 Blood Group</label>
                    {isEditing ? (
                      <select className="input" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
                        <option value="">Select Blood Group</option>
                        {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map((bg) => <option key={bg}>{bg}</option>)}
                      </select>
                    ) : (
                      <p style={{ ...s.value, color: form.bloodGroup ? '#c53030' : '#a0aec0' }}>{form.bloodGroup || 'Not set'}</p>
                    )}
                  </div>
                  <div style={s.field}>
                    <label style={s.label}>🩺 Blood Sugar Level (mg/dL)</label>
                    {isEditing ? (
                      <input className="input" type="number" placeholder="e.g. 90" value={form.bloodSugar} onChange={(e) => setForm({ ...form, bloodSugar: e.target.value })} />
                    ) : (
                      <p style={{ ...s.value, color: form.bloodSugar ? 'var(--text)' : '#a0aec0' }}>{form.bloodSugar ? `${form.bloodSugar} mg/dL` : 'Not set'}</p>
                    )}
                  </div>
                  <div style={s.field}>
                    <label style={s.label}>⚖️ Body Weight (kg)</label>
                    {isEditing ? (
                      <input className="input" type="number" placeholder="e.g. 65" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
                    ) : (
                      <p style={{ ...s.value, color: form.weight ? 'var(--text)' : '#a0aec0' }}>{form.weight ? `${form.weight} kg` : 'Not set'}</p>
                    )}
                  </div>
                  <div style={s.field}>
                    <label style={s.label}>📏 Body Height (cm)</label>
                    {isEditing ? (
                      <input className="input" type="number" placeholder="e.g. 170" value={form.height} onChange={(e) => setForm({ ...form, height: e.target.value })} />
                    ) : (
                      <p style={{ ...s.value, color: form.height ? 'var(--text)' : '#a0aec0' }}>{form.height ? `${form.height} cm` : 'Not set'}</p>
                    )}
                  </div>
                </div>
              </>
            )}

            {saveErr && <p style={s.errMsg}>{saveErr}</p>}
          </div>

          {/* ── Right Panel ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* Stats */}
            <div className="card">
              <h3 style={s.cardTitle}>📊 Account Statistics</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { label: 'Total Appointments', value: stats.total,     color: '#805ad5' },
                  { label: 'Completed',           value: stats.completed, color: '#38a169' },
                  { label: 'Upcoming',            value: stats.upcoming,  color: '#d69e2e' },
                ].map((st) => (
                  <div key={st.label} style={s.statRow}>
                    <span style={s.statLabel}>{st.label}</span>
                    <span style={{ ...s.statVal, color: st.color }}>{st.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Change Password */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={s.cardTitle}>🔒 Change Password</h3>
                <button className="btn btn-outline" style={{ fontSize: '13px', padding: '6px 14px' }} onClick={() => { setShowPw(!showPw); setPwErr(''); }}>
                  {showPw ? 'Cancel' : 'Change'}
                </button>
              </div>

              {showPw && (
                <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={s.field}>
                    <label style={s.label}>Current Password</label>
                    <input className="input" type="password" placeholder="Enter current password"
                      value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} required />
                  </div>
                  <div style={s.field}>
                    <label style={s.label}>New Password</label>
                    <input className="input" type="password" placeholder="Min 6 characters"
                      value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} required />
                  </div>
                  <div style={s.field}>
                    <label style={s.label}>Confirm New Password</label>
                    <input className="input" type="password" placeholder="Repeat new password"
                      value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} required />
                  </div>
                  {pwErr && <p style={s.errMsg}>{pwErr}</p>}
                  <button type="submit" className="btn btn-primary" disabled={pwSaving}>
                    {pwSaving ? 'Updating...' : '🔒 Update Password'}
                  </button>
                </form>
              )}

              {!showPw && <p style={{ fontSize: '13px', color: 'var(--gray-dark)' }}>Keep your account secure with a strong password.</p>}
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

const s = {
  container: { display: 'flex', background: 'var(--background)', minHeight: '100vh' },
  main: { marginLeft: '260px', padding: '32px', width: 'calc(100% - 260px)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' },
  title: { fontSize: '28px', fontWeight: '700', color: 'var(--text)', marginBottom: '4px' },
  sub: { fontSize: '14px', color: 'var(--gray-dark)' },
  successBanner: { background: '#f0fff4', border: '1px solid #9ae6b4', color: '#276749', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px', fontWeight: '500' },
  layout: { display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' },

  avatarSection: { display: 'flex', flexDirection: 'column', alignItems: 'center', paddingBottom: '20px' },
  avatar: { width: '90px', height: '90px', borderRadius: '50%', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px', fontWeight: '700', marginBottom: '12px' },
  profileName: { fontSize: '20px', fontWeight: '700', color: 'var(--text)', marginBottom: '8px' },
  roleBadge: { fontSize: '13px', fontWeight: '600', color: 'white', padding: '4px 14px', borderRadius: '20px', marginBottom: '8px' },
  memberSince: { fontSize: '12px', color: 'var(--gray-dark)' },

  fieldsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '12px', fontWeight: '700', color: 'var(--gray-dark)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  value: { fontSize: '15px', color: 'var(--text)', fontWeight: '500' },
  errMsg: { fontSize: '13px', color: '#c53030', background: '#fff5f5', padding: '10px 14px', borderRadius: '8px', marginTop: '8px' },
  healthAlert: { background: '#fffbeb', border: '1.5px solid #f6e05e', color: '#744210', padding: '12px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: '500', marginBottom: '16px' },

  cardTitle: { fontSize: '16px', fontWeight: '600', color: 'var(--text)', marginBottom: '0' },
  statRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--background)', borderRadius: '8px' },
  statLabel: { fontSize: '13px', color: 'var(--gray-dark)' },
  statVal: { fontSize: '18px', fontWeight: '700' },
};

export default Profile;
