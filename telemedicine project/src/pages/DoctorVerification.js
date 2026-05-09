import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { getDoctorVerification, submitDoctorVerification, getUser } from '../services/api';

const DoctorVerification = () => {
  const navigate = useNavigate();
  const user = getUser();
  const [status, setStatus] = useState(null);
  const [aadharNumber, setAadharNumber] = useState('');
  const [aadharFile, setAadharFile] = useState(null);
  const [degreeFile, setDegreeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [countdown, setCountdown] = useState(15);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getDoctorVerification().then((data) => {
      setStatus(data.verification_status);
      if (data.aadhar_number) setAadharNumber(data.aadhar_number);
    }).catch(() => {});
  }, []);

  const formatAadhar = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 12);
    return digits.replace(/(\d{4})(\d{0,4})(\d{0,4})/, (_, a, b, c) =>
      [a, b, c].filter(Boolean).join(' ')
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clean = aadharNumber.replace(/\s/g, '');
    if (clean.length !== 12) { setError('Aadhar number must be exactly 12 digits.'); return; }
    if (!aadharFile) { setError('Please upload your Aadhar card image.'); return; }

    setLoading(true);
    setError('');
    setResult(null);
    setVerifying(true);
    setCountdown(15);

    const fd = new FormData();
    fd.append('aadhar_number', clean);
    fd.append('aadhar_image', aadharFile);
    if (degreeFile) fd.append('degree_certificate', degreeFile);

    // Countdown timer
    let secs = 15;
    const timer = setInterval(() => {
      secs -= 1;
      setCountdown(secs);
      if (secs <= 0) clearInterval(timer);
    }, 1000);

    // Wait 15 seconds for AI verification animation, then call API
    setTimeout(async () => {
      clearInterval(timer);
      try {
        const res = await submitDoctorVerification(fd);
        setVerifying(false);
        setResult(res);
        setStatus(res.verification_status);
      } catch (err) {
        setVerifying(false);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }, 15000);
  };

  return (
    <div style={s.container}>
      <Sidebar role="doctor" />
      <main style={s.main}>
        <style>{`
          @keyframes scan { 0%{top:0} 100%{top:calc(100% - 4px)} }
          @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
          @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
          @keyframes pulse { 0%,100%{box-shadow:0 0 0 0 rgba(56,161,105,0.4)} 50%{box-shadow:0 0 0 12px rgba(56,161,105,0)} }
        `}</style>

        <div style={s.header}>
          <div>
            <h1 style={s.title}>Doctor Verification</h1>
            <p style={s.sub}>Upload your documents to get verified and appear in patient searches</p>
          </div>
          <button className="btn btn-outline" onClick={() => navigate('/doctor/dashboard')} style={{ fontSize: '13px' }}>
            ← Back to Dashboard
          </button>
        </div>

        {/* Status Banner */}
        {status === 'verified' && (
          <div style={s.verifiedBanner}>
            <div style={s.verifiedIcon}>✅</div>
            <div>
              <p style={s.verifiedTitle}>You are a Verified Doctor!</p>
              <p style={s.verifiedSub}>Your Aadhar has been verified. You are now visible to patients in the appointment booking page.</p>
            </div>
          </div>
        )}

        {status === 'rejected' && (
          <div style={s.rejectedBanner}>
            <div style={{ fontSize: '28px' }}>❌</div>
            <div>
              <p style={{ fontSize: '15px', fontWeight: '700', color: '#c53030', marginBottom: '4px' }}>Verification Failed</p>
              <p style={{ fontSize: '13px', color: '#742a2a' }}>The Aadhar number provided was invalid. Please re-submit with a valid Aadhar number.</p>
            </div>
          </div>
        )}

        <div style={s.layout}>

          {/* Left: Form */}
          <div className="card" style={{ flex: 1 }}>
            <h2 style={s.cardTitle}>📋 Submit Verification Documents</h2>
            <p style={{ fontSize: '13px', color: 'var(--gray-dark)', marginBottom: '24px', lineHeight: '1.6' }}>
              To appear in patient searches, you must verify your identity with a valid Aadhar card and upload your medical degree certificate.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

              {/* Aadhar Number */}
              <div style={s.field}>
                <label style={s.label}>🪪 Aadhar Card Number *</label>
                <input
                  className="input"
                  type="text"
                  placeholder="XXXX XXXX XXXX"
                  value={aadharNumber}
                  onChange={(e) => setAadharNumber(formatAadhar(e.target.value))}
                  maxLength={14}
                  style={{ letterSpacing: '2px', fontSize: '18px', fontWeight: '600' }}
                />
                <p style={s.hint}>Enter your 12-digit Aadhar number. It will be validated by our AI system.</p>
              </div>

              {/* Aadhar Image Upload */}
              <div style={s.field}>
                <label style={s.label}>📷 Upload Aadhar Card Image *</label>
                <div
                  style={{ ...s.uploadBox, borderColor: aadharFile ? '#38a169' : 'var(--gray-light)', background: aadharFile ? '#f0fff4' : 'var(--background)' }}
                  onClick={() => document.getElementById('aadhar-upload').click()}
                >
                  <input id="aadhar-upload" type="file" accept="image/*,.pdf" style={{ display: 'none' }} onChange={(e) => setAadharFile(e.target.files[0])} />
                  {aadharFile ? (
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: '32px', marginBottom: '8px' }}>✅</p>
                      <p style={{ fontSize: '14px', fontWeight: '600', color: '#276749' }}>{aadharFile.name}</p>
                      <p style={{ fontSize: '12px', color: '#38a169' }}>Click to change</p>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: '40px', marginBottom: '8px' }}>🪪</p>
                      <p style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text)' }}>Click to upload Aadhar Card</p>
                      <p style={{ fontSize: '12px', color: 'var(--gray-dark)' }}>JPG, PNG or PDF — Front side</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Degree Certificate Upload - Optional */}
              <div style={s.field}>
                <label style={s.label}>🎓 Upload Degree Certificate <span style={{ fontSize: '11px', color: 'var(--gray-dark)', fontWeight: '400' }}>(Optional)</span></label>
                <div
                  style={{ ...s.uploadBox, borderColor: degreeFile ? '#2b6cb0' : 'var(--gray-light)', background: degreeFile ? '#ebf8ff' : 'var(--background)' }}
                  onClick={() => document.getElementById('degree-upload').click()}
                >
                  <input id="degree-upload" type="file" accept="image/*,.pdf" style={{ display: 'none' }} onChange={(e) => setDegreeFile(e.target.files[0])} />
                  {degreeFile ? (
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: '32px', marginBottom: '8px' }}>✅</p>
                      <p style={{ fontSize: '14px', fontWeight: '600', color: '#2b6cb0' }}>{degreeFile.name}</p>
                      <p style={{ fontSize: '12px', color: '#4299e1' }}>Click to change</p>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: '40px', marginBottom: '8px' }}>🎓</p>
                      <p style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text)' }}>Click to upload Degree Certificate</p>
                      <p style={{ fontSize: '12px', color: 'var(--gray-dark)' }}>MBBS / MD / MS — JPG, PNG or PDF</p>
                    </div>
                  )}
                </div>
              </div>

              {error && <p style={s.errorMsg}>⚠️ {error}</p>}

              <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '14px', fontSize: '15px', fontWeight: '700' }}>
                {loading ? '🔍 Verifying...' : '🔐 Submit for Verification'}
              </button>
            </form>
          </div>

          {/* Right: Info + Status */}
          <div style={{ width: '320px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* Verification Steps */}
            <div className="card">
              <h3 style={s.cardTitle}>🔍 How Verification Works</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {[
                  { step: '1', title: 'Enter Aadhar Number', desc: 'Provide your 12-digit Aadhar number', color: '#2b6cb0' },
                  { step: '2', title: 'Upload Documents', desc: 'Upload Aadhar image & degree certificate', color: '#805ad5' },
                  { step: '3', title: 'AI Verification', desc: 'Our AI validates your Aadhar number instantly', color: '#d69e2e' },
                  { step: '4', title: 'Get Verified', desc: 'Appear in patient doctor search list', color: '#38a169' },
                ].map((item) => (
                  <div key={item.step} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: item.color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: '700', flexShrink: 0 }}>{item.step}</div>
                    <div>
                      <p style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text)', marginBottom: '2px' }}>{item.title}</p>
                      <p style={{ fontSize: '12px', color: 'var(--gray-dark)' }}>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Current Status */}
            <div className="card">
              <h3 style={s.cardTitle}>📊 Verification Status</h3>
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                {status === 'verified' && (
                  <>
                    <div style={{ fontSize: '48px', marginBottom: '12px', animation: 'pulse 2s infinite' }}>✅</div>
                    <p style={{ fontSize: '16px', fontWeight: '700', color: '#276749' }}>Verified Doctor</p>
                    <p style={{ fontSize: '12px', color: '#38a169', marginTop: '6px' }}>Visible to patients</p>
                  </>
                )}
                {status === 'rejected' && (
                  <>
                    <div style={{ fontSize: '48px', marginBottom: '12px' }}>❌</div>
                    <p style={{ fontSize: '16px', fontWeight: '700', color: '#c53030' }}>Verification Failed</p>
                    <p style={{ fontSize: '12px', color: '#c53030', marginTop: '6px' }}>Please re-submit</p>
                  </>
                )}
                {(status === 'pending' || !status) && (
                  <>
                    <div style={{ fontSize: '48px', marginBottom: '12px' }}>⏳</div>
                    <p style={{ fontSize: '16px', fontWeight: '700', color: '#d69e2e' }}>Not Verified</p>
                    <p style={{ fontSize: '12px', color: 'var(--gray-dark)', marginTop: '6px' }}>Submit documents to get verified</p>
                  </>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* AI Verifying Overlay */}
        {verifying && (
          <div style={s.verifyOverlay}>
            <div style={s.verifyBox}>
              <div style={s.scanCard}>
                <div style={s.scanLine} />
                <p style={{ fontSize: '32px', textAlign: 'center' }}>🪪</p>
                <p style={{ fontSize: '13px', color: '#4a5568', textAlign: 'center', marginTop: '8px' }}>Scanning Aadhar...</p>
              </div>
              <div style={s.aiSpinner}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#2b6cb0" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
              </div>
              <p style={s.verifyTitle}>AI Verifying Aadhar...</p>
              <p style={s.verifySub}>Validating your Aadhar number with our AI system</p>
              {/* Countdown */}
              <div style={s.countdownBox}>
                <div style={{ ...s.countdownRing, background: `conic-gradient(#2b6cb0 ${(15 - countdown) / 15 * 360}deg, #ebf8ff 0deg)` }}>
                  <div style={s.countdownInner}>
                    <span style={s.countdownNum}>{countdown}</span>
                    <span style={s.countdownSec}>sec</span>
                  </div>
                </div>
                <p style={{ fontSize: '12px', color: '#718096', marginTop: '8px' }}>Please wait while we verify your Aadhar</p>
              </div>
            </div>
          </div>
        )}

        {/* Result Modal */}
        {result && (
          <div style={s.verifyOverlay} onClick={() => setResult(null)}>
            <div style={{ ...s.verifyBox, animation: 'fadeUp 0.4s ease' }} onClick={(e) => e.stopPropagation()}>
              {result.verified ? (
                <>
                  <div style={{ fontSize: '64px', marginBottom: '16px', animation: 'pulse 1.5s infinite' }}>✅</div>
                  <p style={{ fontSize: '22px', fontWeight: '800', color: '#276749', marginBottom: '8px' }}>Verification Successful!</p>
                  <p style={{ fontSize: '14px', color: '#4a5568', textAlign: 'center', marginBottom: '24px', lineHeight: '1.6' }}>
                    Your Aadhar has been verified by our AI system.<br />You are now a <strong>Verified Doctor</strong> and visible to patients.
                  </p>
                  <div style={{ background: '#f0fff4', border: '1px solid #9ae6b4', borderRadius: '10px', padding: '14px 20px', marginBottom: '20px', textAlign: 'center' }}>
                    <p style={{ fontSize: '13px', color: '#276749', fontWeight: '600' }}>🎉 Patients can now book appointments with you!</p>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontSize: '64px', marginBottom: '16px' }}>❌</div>
                  <p style={{ fontSize: '22px', fontWeight: '800', color: '#c53030', marginBottom: '8px' }}>Verification Failed</p>
                  <p style={{ fontSize: '14px', color: '#4a5568', textAlign: 'center', marginBottom: '24px', lineHeight: '1.6' }}>
                    The Aadhar number you entered is <strong>invalid</strong>.<br />Please check and re-enter your correct 12-digit Aadhar number.
                  </p>
                </>
              )}
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setResult(null)}>
                {result.verified ? 'Go to Dashboard' : 'Try Again'}
              </button>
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
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' },
  title: { fontSize: '28px', fontWeight: '700', color: 'var(--text)', marginBottom: '4px' },
  sub: { fontSize: '14px', color: 'var(--gray-dark)' },
  cardTitle: { fontSize: '16px', fontWeight: '700', color: 'var(--text)', marginBottom: '16px' },
  layout: { display: 'flex', gap: '24px', alignItems: 'flex-start' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '700', color: 'var(--text)' },
  hint: { fontSize: '11px', color: 'var(--gray-dark)' },
  uploadBox: { border: '2px dashed', borderRadius: '12px', padding: '32px 20px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '120px' },
  errorMsg: { fontSize: '13px', color: '#c53030', background: '#fff5f5', padding: '10px 14px', borderRadius: '8px', border: '1px solid #feb2b2' },
  verifiedBanner: { display: 'flex', gap: '16px', alignItems: 'center', background: '#f0fff4', border: '2px solid #38a169', borderRadius: '12px', padding: '20px 24px', marginBottom: '24px' },
  verifiedIcon: { fontSize: '36px', flexShrink: 0 },
  verifiedTitle: { fontSize: '16px', fontWeight: '700', color: '#276749', marginBottom: '4px' },
  verifiedSub: { fontSize: '13px', color: '#38a169' },
  rejectedBanner: { display: 'flex', gap: '16px', alignItems: 'center', background: '#fff5f5', border: '2px solid #fc8181', borderRadius: '12px', padding: '20px 24px', marginBottom: '24px' },
  verifyOverlay: { position: 'fixed', inset: 0, background: 'rgba(235,248,255,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, backdropFilter: 'blur(6px)' },
  verifyBox: { background: 'white', borderRadius: '20px', padding: '40px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.15)', maxWidth: '400px', width: '90%', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  scanCard: { width: '160px', height: '100px', background: '#ebf8ff', borderRadius: '10px', border: '2px solid #90cdf4', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' },
  scanLine: { position: 'absolute', left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg,transparent,#2b6cb0,transparent)', animation: 'scan 1.5s ease-in-out infinite' },
  aiSpinner: { marginBottom: '16px' },
  verifyTitle: { fontSize: '18px', fontWeight: '700', color: '#2b6cb0', marginBottom: '8px' },
  verifySub: { fontSize: '13px', color: '#4a5568', marginBottom: '16px' },
  countdownBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '8px' },
  countdownRing: { width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 1s linear' },
  countdownInner: { width: '64px', height: '64px', borderRadius: '50%', background: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
  countdownNum: { fontSize: '22px', fontWeight: '800', color: '#2b6cb0', lineHeight: 1 },
  countdownSec: { fontSize: '10px', color: '#718096', fontWeight: '600' },
};

export default DoctorVerification;
