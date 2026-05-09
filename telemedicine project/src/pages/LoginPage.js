import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, saveAuth } from '../services/api';

const LoginPage = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState('patient');
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await loginUser(formData);
      if (data.user.role !== role && data.user.role !== 'admin') {
        setError(`This account is registered as a ${data.user.role}. Please use the correct login tab.`);
        setLoading(false);
        return;
      }
      saveAuth(data.token, data.user);
      if (data.user.role === 'doctor') navigate('/doctor/dashboard');
      else if (data.user.role === 'admin') navigate('/admin/dashboard');
      else navigate('/patient/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isDoctor = role === 'doctor';

  return (
    <div style={s.container}>
      {/* Left Panel */}
      <div style={{ ...s.left, background: isDoctor ? 'linear-gradient(135deg,#1a5276,#117a65)' : 'linear-gradient(135deg,#2E86C1,#58D68D)' }}>
        <div style={s.brand}>
          <div style={s.logoBox}>{isDoctor ? '👨‍⚕️' : '🏥'}</div>
          <h1 style={s.brandTitle}>TeleMed RuralCare</h1>
          <p style={s.brandSub}>{isDoctor ? 'Doctor Portal — Manage your patients & appointments' : 'Patient Portal — Quality Healthcare for Everyone'}</p>
          <div style={s.features}>
            {(isDoctor
              ? ['View patient appointments', 'Manage consultations', 'Access medical records', 'Communicate with patients']
              : ['Book appointments easily', 'AI Health Assistant', 'Access medical records', 'Chat with doctors']
            ).map((f, i) => (
              <div key={i} style={s.feature}>✓ {f}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={s.right}>
        <div style={s.formBox}>
          <h2 style={s.title}>Welcome Back</h2>
          <p style={s.sub}>Login to your account</p>

          {/* Role Tabs */}
          <div style={s.tabs}>
            <button style={{ ...s.tab, ...(role === 'patient' ? s.tabActive : {}) }} onClick={() => { setRole('patient'); setError(''); }}>
              🏥 Patient
            </button>
            <button style={{ ...s.tab, ...(role === 'doctor' ? s.tabActiveDoctor : {}) }} onClick={() => { setRole('doctor'); setError(''); }}>
              👨‍⚕️ Doctor
            </button>
          </div>

          <form onSubmit={handleSubmit} style={s.form}>
            <div style={s.group}>
              <label style={s.label}>{isDoctor ? 'Doctor Email' : 'Patient Email'}</label>
              <input type="email" className="input" placeholder={isDoctor ? 'doctor@telemed.com' : 'patient@telemed.com'}
                value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
            </div>
            <div style={s.group}>
              <label style={s.label}>Password</label>
              <input type="password" className="input" placeholder="Enter your password"
                value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
            </div>

            {error && <p style={s.error}>{error}</p>}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px', background: isDoctor ? '#117a65' : undefined }} disabled={loading}>
              {loading ? 'Logging in...' : `Login as ${isDoctor ? 'Doctor' : 'Patient'}`}
            </button>
          </form>

          <p style={s.foot}>Don't have an account? <Link to="/register" style={s.link}>Register here</Link></p>
          <p style={{ textAlign: 'center', marginTop: '8px' }}>
            <Link to="/" style={{ fontSize: '13px', color: 'var(--gray-dark)', textDecoration: 'none' }}>← Back to Home</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

const s = {
  container: { display: 'flex', minHeight: '100vh' },
  left: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px', color: 'white' },
  brand: { textAlign: 'center', maxWidth: '400px' },
  logoBox: { fontSize: '64px', marginBottom: '16px' },
  brandTitle: { fontSize: '32px', fontWeight: '700', marginBottom: '12px' },
  brandSub: { fontSize: '16px', opacity: 0.9, marginBottom: '32px', lineHeight: '1.6' },
  features: { display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'left' },
  feature: { fontSize: '14px', opacity: 0.9, padding: '8px 16px', background: 'rgba(255,255,255,0.15)', borderRadius: '8px' },
  right: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px', background: 'white' },
  formBox: { width: '100%', maxWidth: '420px' },
  title: { fontSize: '28px', fontWeight: '700', color: 'var(--text)', marginBottom: '6px' },
  sub: { fontSize: '14px', color: 'var(--gray-dark)', marginBottom: '28px' },
  tabs: { display: 'flex', gap: '0', marginBottom: '28px', border: '1px solid var(--gray-light)', borderRadius: '10px', overflow: 'hidden' },
  tab: { flex: 1, padding: '12px', border: 'none', background: 'var(--background)', fontSize: '14px', fontWeight: '600', cursor: 'pointer', color: 'var(--gray-dark)' },
  tabActive: { background: '#2E86C1', color: 'white' },
  tabActiveDoctor: { background: '#117a65', color: 'white' },
  form: { display: 'flex', flexDirection: 'column', gap: '18px' },
  group: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '600', color: 'var(--text)' },
  error: { fontSize: '13px', color: 'red', background: '#fff0f0', padding: '10px 14px', borderRadius: '6px', border: '1px solid #ffcccc' },
  foot: { textAlign: 'center', fontSize: '14px', color: 'var(--gray-dark)', marginTop: '24px' },
  link: { color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' },
};

export default LoginPage;
