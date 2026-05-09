import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { getUser, getDoctors, getNotifications, getProfile } from '../services/api';

const services = [
  { icon: '👴', label: 'Geriatric Care' },
  { icon: '🛡️', label: 'Preventive Care' },
  { icon: '🩺', label: 'Specialist Consultation' },
  { icon: '💊', label: 'Medication Management' },
  { icon: '🩸', label: 'Diabetic Counselling' },
  { icon: '🩹', label: 'Wound Care' },
  { icon: '🕊️', label: 'Palliative Care' },
  { icon: '📋', label: 'Routine Check-up' },
];

const benefits = [
  { icon: '❤️', title: 'Personalised Treatment', desc: 'Our personalised approach promotes confidence between patients and healthcare professionals for better recovery.' },
  { icon: '⏱️', title: 'No Waiting Time', desc: "Skip long hospital queues. A doctor's home visit saves time and lets you see the doctor at your convenience." },
  { icon: '💰', title: 'Cost-Effective', desc: 'Considering travel expenses, having a doctor come to your house is far more economical for superior care.' },
  { icon: '🚗', title: 'No Need to Travel', desc: 'Simply fix an appointment on-call and be treated at home — ideal for elderly and bed-ridden patients.' },
];

const PatientDashboard = () => {
  const navigate = useNavigate();
  const user = getUser();
  const [visible, setVisible] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [joining, setJoining] = useState(null);
  const [healthAlert, setHealthAlert] = useState(false);
  const [showAlert, setShowAlert] = useState(true);

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
    getDoctors().then(setDoctors).catch(() => {});
    getNotifications().then((n) => setNotifications(n.slice(0, 5))).catch(() => {});
    // Check if health profile is incomplete
    getProfile().then((profile) => {
      if (!profile.blood_group || !profile.blood_sugar || !profile.weight || !profile.height) {
        setHealthAlert(true);
      }
    }).catch(() => { setHealthAlert(true); });
  }, []);

  const anim = (delay) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateY(0)' : 'translateY(24px)',
    transition: `all 0.6s ease ${delay}`,
  });

  return (
    <div style={s.container}>
      <Sidebar role="patient" />
      <main style={s.main}>
        <style>{`
          @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
          @keyframes liveIn { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
          @keyframes slideRight { from{opacity:0;transform:translateX(30px)} to{opacity:1;transform:translateX(0)} }
          @keyframes alertPulse { 0%,100%{box-shadow:0 0 0 0 rgba(229,62,62,0.5)} 50%{box-shadow:0 0 0 8px rgba(229,62,62,0)} }
          @keyframes alertSlide { from{opacity:0;transform:translateX(60px)} to{opacity:1;transform:translateX(0)} }
        `}</style>

        {/* ── Blinking Health Alert ── */}
        {healthAlert && showAlert && (
          <div style={s.alertBox}>
            <div style={s.alertDot} />
            <div style={s.alertContent}>
              <p style={s.alertTitle}>⚠️ Complete Your Health Profile!</p>
              <p style={s.alertDesc}>Please update your <strong>Blood Group</strong>, <strong>Blood Sugar</strong>, <strong>Weight</strong> and <strong>Height</strong> for better care.</p>
            </div>
            <button style={s.alertBtn} onClick={() => navigate('/profile')}>Update Now →</button>
            <button style={s.alertClose} onClick={() => setShowAlert(false)}>✕</button>
          </div>
        )}

        {/* ── Hero ── */}
        <div style={{ ...s.hero, ...anim('0s') }}>
          <div style={s.heroLeft}>
            <span style={s.heroBadge}>🏥 Home Healthcare Services</span>
            <h1 style={s.heroTitle}>Doctor Consultation<br /><span style={s.heroHighlight}>At Your Doorstep</span></h1>
            <p style={s.heroDesc}>Our home visiting doctor team assists patients who are confined to bed due to illness or old age and have trouble travelling to the hospital for treatment.</p>
            <div style={s.heroContacts}>
              <a href="tel:1234567890" style={s.contactChip}>📞 1234567890</a>
              <a href="tel:1234567890" style={s.contactChip}>📞 1234567890</a>
            </div>
            <button style={s.heroBtn} onClick={() => navigate('/book-appointment')}>📅 Book an Appointment</button>
          </div>
          <div style={s.heroRight}>
            <img src="https://www.inhousemedicare.com/wp-content/uploads/2022/06/Doctor-consultation-768x566.png" alt="Doctor Consultation" style={s.heroImg} />
          </div>
        </div>

        {/* ── Quick Actions ── */}
        <div style={{ ...s.statsGrid, ...anim('0.2s') }}>
          {[
            { label: 'Book Appointment',   emoji: '📅', color: '#2E86C1', path: '/book-appointment' },
            { label: 'AI Health Assistant',emoji: '🤖', color: '#d69e2e', path: '/ai-assistant' },
            { label: 'Medical Records',    emoji: '📋', color: '#38a169', path: '/medical-records' },
          ].map((st) => (
            <div key={st.label} className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer' }} onClick={() => navigate(st.path)}>
              <div style={{ width: '52px', height: '52px', borderRadius: '12px', background: st.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>{st.emoji}</div>
              <p style={{ fontSize: '14px', fontWeight: '600', color: st.color }}>{st.label}</p>
            </div>
          ))}
        </div>

        {/* ── Two Column Layout ── */}
        <div style={s.twoCol}>

          {/* LEFT */}
          <div style={{ flex: 1, minWidth: 0 }}>

            {/* About */}
            <div style={{ ...s.aboutBox, ...anim('0.3s') }}>
              <h2 style={s.sectionTitle}>The Best Doctor Consultation At Home</h2>
              <p style={s.aboutText}>With today's hectic lifestyle, home doctor services are becoming more common. At <strong>Inhouse Medicare</strong>, we bring back the concept of a family doctor and offer consultations in the comfort of your home.</p>
              <p style={s.aboutText}>Our experts understand the geriatric world and strive hard to build trust and faith, making a positive difference in the lives of older adults.</p>
            </div>

            {/* Services */}
            <div style={{ marginBottom: '28px', ...anim('0.4s') }}>
              <h2 style={s.sectionTitle}>🩺 Our Services</h2>
              <div style={s.servicesGrid}>
                {services.map((sv) => (
                  <div key={sv.label} style={s.serviceCard}>
                    <span style={{ fontSize: '28px', display: 'block', marginBottom: '10px' }}>{sv.icon}</span>
                    <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text)' }}>{sv.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Benefits */}
            <div style={{ marginBottom: '28px', ...anim('0.5s') }}>
              <h2 style={s.sectionTitle}>✨ Why Choose Us</h2>
              <div style={s.benefitsGrid}>
                {benefits.map((b) => (
                  <div key={b.title} style={s.benefitCard}>
                    <span style={{ fontSize: '28px', flexShrink: 0 }}>{b.icon}</span>
                    <div>
                      <p style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text)', marginBottom: '6px' }}>{b.title}</p>
                      <p style={{ fontSize: '13px', color: 'var(--gray-dark)', lineHeight: '1.6' }}>{b.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* About Us */}
            <div style={{ ...s.aboutUsBox, ...anim('0.55s') }}>
              <span style={s.aboutUsBadge}>🏥 About Us</span>
              <p style={{ fontSize: '15px', color: '#2d3748', lineHeight: '1.8', marginBottom: '10px', fontWeight: '500', marginTop: '16px' }}>
                We are a <strong>next-generation telemedicine platform</strong> dedicated to transforming the way healthcare is delivered. Our mission is to make quality medical care <strong>accessible, affordable, and convenient</strong> for everyone — anytime, anywhere.
              </p>
              <p style={{ fontSize: '14px', color: 'var(--gray-dark)', lineHeight: '1.8', marginBottom: '24px' }}>
                In today's fast-paced world, visiting hospitals for every consultation can be time-consuming. Our platform bridges this gap by connecting patients with certified doctors through secure video consultations, chat, and digital prescriptions.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px', marginBottom: '24px' }}>
                {[
                  { title: '🌍 Our Mission', color: '#4299e1', text: 'To provide seamless, reliable, and accessible healthcare services using technology, ensuring no one is deprived of medical attention.' },
                  { title: '🎯 Our Vision',  color: '#38a169', text: 'To become a trusted global healthcare platform that empowers individuals through digital innovation and smart medical solutions.' },
                  { title: '🤝 Our Commitment', color: '#805ad5', text: 'We prioritize patient safety, data privacy, and high-quality medical support through continuous innovation.' },
                ].map((c) => (
                  <div key={c.title} style={{ background: 'var(--background)', borderRadius: '12px', padding: '20px', borderTop: `4px solid ${c.color}`, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                    <p style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text)', marginBottom: '8px' }}>{c.title}</p>
                    <p style={{ fontSize: '13px', color: 'var(--gray-dark)', lineHeight: '1.7' }}>{c.text}</p>
                  </div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div>
                  <p style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text)', marginBottom: '12px', paddingBottom: '8px', borderBottom: '2px solid var(--gray-light)' }}>💡 What We Offer</p>
                  {['👨‍⚕️ Online Doctor Consultations (24/7)', '📅 Easy Appointment Scheduling', '💊 Digital Prescriptions & Reminders', '📊 Health Tracking & Reports', '🔒 Secure Medical Records', '💬 Chat & Video Consultation'].map((item) => (
                    <div key={item} style={{ fontSize: '13px', color: 'var(--text)', background: 'var(--background)', padding: '9px 14px', borderRadius: '8px', border: '1px solid var(--gray-light)', fontWeight: '500', marginBottom: '7px' }}>{item}</div>
                  ))}
                </div>
                <div>
                  <p style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text)', marginBottom: '12px', paddingBottom: '8px', borderBottom: '2px solid var(--gray-light)' }}>❤️ Why Choose Us</p>
                  {['✅ Trusted & Verified Doctors', '⚡ Fast and Convenient Access', '🖥️ User-Friendly Interface', '🔐 Secure & Private Data', '💰 Affordable Healthcare'].map((item) => (
                    <div key={item} style={{ fontSize: '13px', color: 'var(--text)', background: 'var(--background)', padding: '9px 14px', borderRadius: '8px', border: '1px solid var(--gray-light)', fontWeight: '500', marginBottom: '7px' }}>{item}</div>
                  ))}
                </div>
              </div>
            </div>

          </div>{/* end left */}

          {/* RIGHT COLUMN */}
          <div style={s.rightCol}>

            {/* Notifications */}
            <div style={{ ...s.rightCard, opacity: visible ? 1 : 0, animation: visible ? 'slideRight 0.6s ease 0.4s both' : 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={s.rightCardTitle}>🔔 Notifications</h3>
                <button style={s.viewAllBtn} onClick={() => navigate('/notifications')}>View All →</button>
              </div>
              {notifications.length === 0 ? (
                <p style={{ fontSize: '13px', color: 'var(--gray-dark)', textAlign: 'center', padding: '20px 0' }}>No notifications yet.</p>
              ) : notifications.map((n) => (
                <div key={n.id} style={{ display: 'flex', gap: '10px', padding: '10px', background: n.is_read ? 'var(--background)' : '#ebf8ff', borderRadius: '8px', marginBottom: '8px', border: n.is_read ? '1px solid var(--gray-light)' : '1px solid #90cdf4' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: n.is_read ? '#cbd5e0' : '#2b6cb0', marginTop: '5px', flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text)', marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.title}</p>
                    <p style={{ fontSize: '11px', color: 'var(--gray-dark)', lineHeight: '1.5', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{n.message}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Live Meeting */}
            <div style={{ ...s.rightCard, opacity: visible ? 1 : 0, animation: visible ? 'slideRight 0.6s ease 0.55s both' : 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#e53e3e', display: 'inline-block', animation: 'blink 1.2s infinite', boxShadow: '0 0 0 3px rgba(229,62,62,0.2)' }} />
                  <h3 style={s.rightCardTitle}>Live Consultations</h3>
                </div>
                <span style={{ background: '#f0fff4', color: '#276749', fontSize: '11px', fontWeight: '700', padding: '3px 10px', borderRadius: '10px', border: '1px solid #9ae6b4' }}>
                  {doctors.length} Online
                </span>
              </div>

              {doctors.length === 0 ? (
                <p style={{ fontSize: '13px', color: 'var(--gray-dark)', textAlign: 'center', padding: '20px 0' }}>No doctors available right now.</p>
              ) : doctors.map((doc, i) => (
                <div key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'var(--background)', borderRadius: '10px', marginBottom: '10px', border: '1px solid var(--gray-light)', animation: visible ? `liveIn 0.4s ease ${0.6 + i * 0.1}s both` : 'none' }}>
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: `hsl(${i * 60 % 360},60%,45%)`, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: '800' }}>
                      {doc.full_name.replace('Dr. ', '').charAt(0)}
                    </div>
                    <div style={{ position: 'absolute', bottom: 0, right: 0, width: '12px', height: '12px', borderRadius: '50%', background: '#38a169', border: '2px solid white' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text)', marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.full_name}</p>
                    <p style={{ fontSize: '11px', color: 'var(--gray-dark)', marginBottom: '2px' }}>{doc.specialty}</p>
                    <p style={{ fontSize: '11px', color: '#38a169', fontWeight: '600' }}>⭐ {doc.rating} · {doc.experience}</p>
                  </div>
                  <button
                    style={{ background: joining === doc.id ? '#c53030' : 'linear-gradient(135deg,#e53e3e,#c53030)', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 12px', fontSize: '11px', fontWeight: '700', cursor: 'pointer', flexShrink: 0, boxShadow: '0 2px 8px rgba(229,62,62,0.3)', opacity: joining === doc.id ? 0.7 : 1 }}
                    onClick={() => { setJoining(doc.id); setTimeout(() => { setJoining(null); navigate('/consultation'); }, 800); }}
                    disabled={joining === doc.id}
                  >
                    {joining === doc.id ? '⏳...' : '🎥 Join'}
                  </button>
                </div>
              ))}

              <button className="btn btn-outline" style={{ width: '100%', fontSize: '12px', marginTop: '4px' }} onClick={() => navigate('/consultation')}>
                View All Consultations →
              </button>
            </div>

          </div>{/* end right col */}
        </div>{/* end twoCol */}

        {/* ── Contact Footer ── */}
        <div style={{ ...s.contactBox, ...anim('0.7s') }}>
          <div style={s.contactGrid}>
            <div>
              <h3 style={s.contactTitle}>📍 Address</h3>
              <p style={s.contactText}>123, Kalidas Road, Ram Nagar,<br />Coimbatore, Tamil Nadu – 641009.</p>
            </div>
            <div>
              <h3 style={s.contactTitle}>📞 Call Us</h3>
              <p style={s.contactText}>Inhouse: <a href="tel:1234567890" style={s.contactLink}>1234567890</a></p>
              <p style={s.contactText}>Arrow Hospital: <a href="tel:1234567890" style={s.contactLink}>1234567890</a></p>
            </div>
            <div>
              <h3 style={s.contactTitle}>✉️ Email</h3>
              <p style={s.contactText}><a href="mailto:info@inhousemedicare.com" style={s.contactLink}>info@inhousemedicare.com</a></p>
            </div>
            <div>
              <h3 style={s.contactTitle}>🔗 Quick Links</h3>
              <p style={s.contactText}>Home | About Us | Gallery | Blogs | Contact Us</p>
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                {['Facebook', 'Instagram', 'Youtube', 'LinkedIn'].map((sm) => (
                  <span key={sm} style={s.socialChip}>{sm}</span>
                ))}
              </div>
            </div>
          </div>
          <div style={s.footerBottom}>
            <p style={{ fontSize: '12px', color: '#a0aec0' }}>© 2026 Inhouse Medicare · Coimbatore's Most Trusted Home Healthcare Provider</p>
          </div>
        </div>

      </main>
    </div>
  );
};

const s = {
  container: { display: 'flex', background: 'var(--background)', minHeight: '100vh' },
  main: { marginLeft: '260px', padding: '32px', width: 'calc(100% - 260px)' },

  hero: { display: 'flex', alignItems: 'center', gap: '40px', background: 'linear-gradient(135deg,#1a365d 0%,#2b6cb0 60%,#4299e1 100%)', borderRadius: '20px', padding: '48px', marginBottom: '28px' },
  heroLeft: { flex: 1 },
  heroBadge: { display: 'inline-block', background: 'rgba(255,255,255,0.15)', color: 'white', fontSize: '12px', fontWeight: '600', padding: '6px 14px', borderRadius: '20px', marginBottom: '16px', border: '1px solid rgba(255,255,255,0.2)' },
  heroTitle: { fontSize: '36px', fontWeight: '800', color: 'white', lineHeight: '1.2', marginBottom: '16px' },
  heroHighlight: { color: '#90cdf4' },
  heroDesc: { fontSize: '14px', color: 'rgba(255,255,255,0.85)', lineHeight: '1.7', marginBottom: '24px', maxWidth: '480px' },
  heroContacts: { display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' },
  contactChip: { background: 'rgba(255,255,255,0.15)', color: 'white', padding: '8px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: '600', textDecoration: 'none', border: '1px solid rgba(255,255,255,0.3)' },
  heroBtn: { background: 'white', color: '#2b6cb0', border: 'none', padding: '14px 28px', borderRadius: '10px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,0,0,0.15)' },
  heroRight: { flexShrink: 0 },
  heroImg: { width: '340px', height: '250px', objectFit: 'cover', borderRadius: '16px', boxShadow: '0 8px 32px rgba(0,0,0,0.3)', border: '3px solid rgba(255,255,255,0.2)' },

  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '20px', marginBottom: '28px' },

  twoCol: { display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px', marginBottom: '28px', alignItems: 'start' },

  aboutBox: { background: 'linear-gradient(135deg,#ebf8ff,#f0fff4)', borderRadius: '16px', padding: '28px', marginBottom: '24px', border: '1px solid #bee3f8' },
  aboutText: { fontSize: '14px', color: '#2d3748', lineHeight: '1.8', marginBottom: '10px' },
  sectionTitle: { fontSize: '20px', fontWeight: '700', color: 'var(--text)', marginBottom: '18px' },

  servicesGrid: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px' },
  serviceCard: { background: 'white', borderRadius: '12px', padding: '18px 14px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid var(--gray-light)' },

  benefitsGrid: { display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '14px' },
  benefitCard: { display: 'flex', gap: '14px', alignItems: 'flex-start', background: 'white', borderRadius: '12px', padding: '18px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid var(--gray-light)', borderLeft: '4px solid var(--primary)' },

  aboutUsBox: { background: 'white', borderRadius: '16px', padding: '28px', marginBottom: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.07)', border: '1px solid var(--gray-light)' },
  aboutUsBadge: { display: 'inline-block', background: 'linear-gradient(135deg,#2b6cb0,#4299e1)', color: 'white', fontSize: '13px', fontWeight: '700', padding: '7px 18px', borderRadius: '20px', boxShadow: '0 2px 8px rgba(66,153,225,0.4)' },

  // Right column
  rightCol: { display: 'flex', flexDirection: 'column', gap: '20px', position: 'sticky', top: '24px' },
  rightCard: { background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', border: '1px solid var(--gray-light)' },
  rightCardTitle: { fontSize: '15px', fontWeight: '700', color: 'var(--text)' },
  viewAllBtn: { background: 'none', border: 'none', color: 'var(--primary)', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },

  // Contact footer
  contactBox: { background: '#1a202c', borderRadius: '16px', padding: '36px', marginBottom: '8px' },
  contactGrid: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '24px', marginBottom: '24px' },
  contactTitle: { fontSize: '14px', fontWeight: '700', color: '#90cdf4', marginBottom: '10px' },
  contactText: { fontSize: '13px', color: '#cbd5e0', lineHeight: '1.7' },
  contactLink: { color: '#90cdf4', textDecoration: 'none', fontWeight: '600' },
  socialChip: { background: '#2d3748', color: '#90cdf4', fontSize: '11px', fontWeight: '600', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer' },
  footerBottom: { borderTop: '1px solid #2d3748', paddingTop: '16px', textAlign: 'center' },

  // Health Alert
  alertBox: {
    position: 'fixed', top: '20px', right: '20px', zIndex: 9999,
    background: 'white', border: '1.5px solid #fc8181',
    borderLeft: '5px solid #e53e3e', borderRadius: '12px',
    padding: '16px 18px', display: 'flex', alignItems: 'center', gap: '12px',
    maxWidth: '400px', boxShadow: '0 8px 32px rgba(229,62,62,0.2)',
    animation: 'alertSlide 0.4s ease, alertPulse 2s ease 0.5s infinite',
  },
  alertDot: {
    width: '12px', height: '12px', borderRadius: '50%', background: '#e53e3e',
    flexShrink: 0, animation: 'blink 1s infinite',
    boxShadow: '0 0 0 3px rgba(229,62,62,0.2)',
  },
  alertContent: { flex: 1, minWidth: 0 },
  alertTitle: { fontSize: '13px', fontWeight: '700', color: '#c53030', marginBottom: '3px' },
  alertDesc: { fontSize: '12px', color: '#718096', lineHeight: '1.5' },
  alertBtn: {
    background: '#e53e3e', color: 'white', border: 'none',
    borderRadius: '8px', padding: '7px 12px', fontSize: '12px',
    fontWeight: '700', cursor: 'pointer', flexShrink: 0, whiteSpace: 'nowrap',
  },
  alertClose: {
    background: 'none', border: 'none', fontSize: '16px',
    cursor: 'pointer', color: '#a0aec0', flexShrink: 0, padding: '0 4px',
  },
};

export default PatientDashboard;
