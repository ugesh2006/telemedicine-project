import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../services/api';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState('patient');
  const [formData, setFormData] = useState({ fullName: '', email: '', phone: '', password: '', confirmPassword: '', specialty: '', experience: '', qualification: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');

  const validate = () => {
    const e = {};
    if (!formData.fullName) e.fullName = 'Full name is required';
    if (!formData.email) e.email = 'Email is required';
    if (!formData.phone) e.phone = 'Phone is required';
    if (!formData.password || formData.password.length < 6) e.password = 'Min 6 characters';
    if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (role === 'doctor' && !formData.specialty) e.specialty = 'Specialty is required';
    if (role === 'doctor' && !formData.experience) e.experience = 'Experience is required';
    if (role === 'doctor' && !formData.qualification) e.qualification = 'Qualification is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    setServerError('');
    setSuccess('');
    try {
      // Auto-add Dr. prefix for doctors
      const finalName = role === 'doctor' && !formData.fullName.startsWith('Dr.')
        ? `Dr. ${formData.fullName}`
        : formData.fullName;
      await registerUser({ fullName: finalName, email: formData.email, phone: formData.phone, password: formData.password, role, specialty: formData.specialty, experience: formData.experience, qualification: formData.qualification });
      setSuccess(`${role === 'doctor' ? 'Doctor' : 'Patient'} account created! Redirecting to login...`);
      if (role === 'patient') {
        setTimeout(() => {
          alert('✅ Registration Successful!\n\n📋 Please complete your health profile after login:\n\n🩸 Blood Group (e.g. A+, B+, O+)\n🩺 Blood Sugar Level (mg/dL)\n⚖️ Body Weight (kg)\n📏 Body Height (cm)\n\nYou can update these in your Profile page after logging in.');
          navigate('/login');
        }, 500);
      } else {
        setTimeout(() => navigate('/login'), 1500);
      }
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => setFormData({ ...formData, [field]: e.target.value });
  const isDoctor = role === 'doctor';

  return (
    <div style={s.container}>
      {/* Left Panel */}
      <div style={{ ...s.left, background: isDoctor ? 'linear-gradient(135deg,#1a5276,#117a65)' : 'linear-gradient(135deg,#2E86C1,#58D68D)' }}>
        <div style={s.brand}>
          <div style={s.logoBox}>{isDoctor ? '👨⚕️' : '🏥'}</div>
          <h1 style={s.brandTitle}>{isDoctor ? 'Join as Doctor' : 'Join as Patient'}</h1>
          <p style={s.brandSub}>{isDoctor ? 'Register to manage your patients and appointments on TeleMed RuralCare' : 'Register to access quality healthcare from anywhere'}</p>
          <div style={s.infoBox}>
            <p style={s.infoTitle}>{isDoctor ? '🩺 Doctor Benefits' : '💊 Patient Benefits'}</p>
            {(isDoctor
              ? ['Manage patient appointments', 'Video consultations', 'Digital prescriptions', 'Patient health records']
              : ['Book doctor appointments', 'AI Health Assistant', 'Medical records storage', 'Secure messaging']
            ).map((f, i) => <p key={i} style={s.infoItem}>✓ {f}</p>)}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={s.right}>
        <div style={s.formBox}>
          <h2 style={s.title}>Create Account</h2>
          <p style={s.sub}>Fill in your details to get started</p>

          {/* Role Tabs */}
          <div style={s.tabs}>
            <button style={{ ...s.tab, ...(role === 'patient' ? s.tabActive : {}) }} onClick={() => { setRole('patient'); setErrors({}); setServerError(''); }}>
              🏥 Register as Patient
            </button>
            <button style={{ ...s.tab, ...(role === 'doctor' ? s.tabActiveDoctor : {}) }} onClick={() => { setRole('doctor'); setErrors({}); setServerError(''); }}>
              👨⚕️ Register as Doctor
            </button>
          </div>

          <form onSubmit={handleSubmit} style={s.form}>
            <div style={s.group}>
              <label style={s.label}>{isDoctor ? 'Full Name (without Dr. prefix)' : 'Full Name'}</label>
              <input type="text" className="input" placeholder={isDoctor ? 'e.g. John Smith (Dr. will be added automatically)' : 'Enter your full name'} value={formData.fullName} onChange={set('fullName')} />
              {errors.fullName && <span style={s.err}>{errors.fullName}</span>}
            </div>

            <div style={s.row}>
              <div style={s.group}>
                <label style={s.label}>Email Address</label>
                <input type="email" className="input" placeholder="Enter email" value={formData.email} onChange={set('email')} />
                {errors.email && <span style={s.err}>{errors.email}</span>}
              </div>
              <div style={s.group}>
                <label style={s.label}>Phone Number</label>
                <input type="tel" className="input" placeholder="Enter phone" value={formData.phone} onChange={set('phone')} />
                {errors.phone && <span style={s.err}>{errors.phone}</span>}
              </div>
            </div>

            <div style={s.row}>
              <div style={s.group}>
                <label style={s.label}>Password</label>
                <input type="password" className="input" placeholder="Min 6 characters" value={formData.password} onChange={set('password')} />
                {errors.password && <span style={s.err}>{errors.password}</span>}
              </div>
              <div style={s.group}>
                <label style={s.label}>Confirm Password</label>
                <input type="password" className="input" placeholder="Repeat password" value={formData.confirmPassword} onChange={set('confirmPassword')} />
                {errors.confirmPassword && <span style={s.err}>{errors.confirmPassword}</span>}
              </div>
            </div>

            {/* Doctor-specific fields */}
            {isDoctor && (
              <>
                <div style={s.group}>
                  <label style={s.label}>Medical Qualification *</label>
                  <select className="input" value={formData.qualification} onChange={set('qualification')}>
                    <option value="">Select Qualification</option>
                    <option>MBBS</option>
                    <option>MBBS, MD</option>
                    <option>MBBS, MS</option>
                    <option>MBBS, DM</option>
                    <option>BDS</option>
                    <option>BAMS</option>
                    <option>BHMS</option>
                    <option>MBBS, DNB</option>
                    <option>MBBS, MCh</option>
                  </select>
                  {errors.qualification && <span style={s.err}>{errors.qualification}</span>}
                </div>

                <div style={s.row}>
                  <div style={s.group}>
                    <label style={s.label}>Specialization *</label>
                    <select className="input" value={formData.specialty} onChange={set('specialty')}>
                      <option value="">Select Specialty</option>
                      <option>General Physician</option>
                      <option>Cardiologist</option>
                      <option>Dermatologist</option>
                      <option>Pediatrician</option>
                      <option>Neurologist</option>
                      <option>Orthopedic Surgeon</option>
                      <option>Gynecologist</option>
                      <option>Psychiatrist</option>
                      <option>Ophthalmologist</option>
                      <option>ENT Specialist</option>
                      <option>Diabetologist</option>
                      <option>Pulmonologist</option>
                      <option>Gastroenterologist</option>
                      <option>Urologist</option>
                      <option>Oncologist</option>
                      <option>Endocrinologist</option>
                      <option>Rheumatologist</option>
                      <option>Nephrologist</option>
                    </select>
                    {errors.specialty && <span style={s.err}>{errors.specialty}</span>}
                  </div>
                  <div style={s.group}>
                    <label style={s.label}>Years of Experience *</label>
                    <select className="input" value={formData.experience} onChange={set('experience')}>
                      <option value="">Select Experience</option>
                      <option>0-1 years</option>
                      <option>1-3 years</option>
                      <option>3-5 years</option>
                      <option>5-8 years</option>
                      <option>8-10 years</option>
                      <option>10-15 years</option>
                      <option>15-20 years</option>
                      <option>20+ years</option>
                    </select>
                    {errors.experience && <span style={s.err}>{errors.experience}</span>}
                  </div>
                </div>
              </>
            )}

            {serverError && <p style={s.errorMsg}>{serverError}</p>}
            {success    && <p style={s.successMsg}>{success}</p>}

            {/* Health profile reminder for patients */}
            {!isDoctor && (
              <div style={s.healthReminder}>
                <p style={s.reminderTitle}>📋 After registration, please update your health profile:</p>
                <div style={s.reminderGrid}>
                  <span style={s.reminderItem}>🩸 Blood Group</span>
                  <span style={s.reminderItem}>🩺 Blood Sugar Level</span>
                  <span style={s.reminderItem}>⚖️ Body Weight</span>
                  <span style={s.reminderItem}>📏 Body Height</span>
                </div>
                <p style={s.reminderNote}>You can fill these in your Profile page after login.</p>
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', background: isDoctor ? '#117a65' : undefined }} disabled={loading}>
              {loading ? 'Creating Account...' : `Register as ${isDoctor ? 'Doctor' : 'Patient'}`}
            </button>
          </form>

          <p style={s.foot}>Already have an account? <Link to="/login" style={s.link}>Login here</Link></p>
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
  brandTitle: { fontSize: '30px', fontWeight: '700', marginBottom: '12px' },
  brandSub: { fontSize: '15px', opacity: 0.9, marginBottom: '28px', lineHeight: '1.6' },
  infoBox: { background: 'rgba(255,255,255,0.15)', borderRadius: '12px', padding: '20px', textAlign: 'left' },
  infoTitle: { fontSize: '14px', fontWeight: '700', marginBottom: '10px' },
  infoItem: { fontSize: '13px', opacity: 0.9, marginBottom: '6px' },
  right: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px', background: 'white', overflowY: 'auto' },
  formBox: { width: '100%', maxWidth: '560px' },
  title: { fontSize: '26px', fontWeight: '700', color: 'var(--text)', marginBottom: '6px' },
  sub: { fontSize: '14px', color: 'var(--gray-dark)', marginBottom: '24px' },
  tabs: { display: 'flex', marginBottom: '24px', border: '1px solid var(--gray-light)', borderRadius: '10px', overflow: 'hidden' },
  tab: { flex: 1, padding: '12px 8px', border: 'none', background: 'var(--background)', fontSize: '13px', fontWeight: '600', cursor: 'pointer', color: 'var(--gray-dark)' },
  tabActive: { background: '#2E86C1', color: 'white' },
  tabActiveDoctor: { background: '#117a65', color: 'white' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  group: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '600', color: 'var(--text)' },
  err: { fontSize: '12px', color: 'var(--danger)' },
  errorMsg: { fontSize: '13px', color: 'red', background: '#fff0f0', padding: '10px 14px', borderRadius: '6px', border: '1px solid #ffcccc' },
  successMsg: { fontSize: '13px', color: 'green', background: '#f0fff4', padding: '10px 14px', borderRadius: '6px', border: '1px solid #b2f5c8' },
  foot: { textAlign: 'center', fontSize: '14px', color: 'var(--gray-dark)', marginTop: '20px' },
  link: { color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' },
  healthReminder: { background: '#fffbeb', border: '1.5px solid #f6e05e', borderRadius: '10px', padding: '14px 16px' },
  reminderTitle: { fontSize: '13px', fontWeight: '700', color: '#744210', marginBottom: '10px' },
  reminderGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '8px' },
  reminderItem: { fontSize: '12px', color: '#744210', background: 'rgba(246,224,94,0.3)', padding: '5px 10px', borderRadius: '6px', fontWeight: '500' },
  reminderNote: { fontSize: '11px', color: '#92400e', fontStyle: 'italic' },
};

export default RegisterPage;
