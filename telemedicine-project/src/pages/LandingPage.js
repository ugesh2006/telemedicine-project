import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const useInView = (threshold = 0.15) => {
  const ref = useRef(null);
  const [visible, setVisible] = React.useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
};

const OFFERS = [
  { emoji: '👨⚕️', title: 'Online Doctor Consultations', desc: 'Connect with certified doctors 24/7 from anywhere in the world.' },
  { emoji: '📅', title: 'Easy Appointment Scheduling',  desc: 'Book, reschedule or cancel appointments in just a few seconds.' },
  { emoji: '💊', title: 'Digital Prescriptions',        desc: 'Receive prescriptions digitally with built-in medicine reminders.' },
  { emoji: '📊', title: 'Health Tracking & Reports',    desc: 'Monitor your health metrics and view detailed progress reports.' },
  { emoji: '🔒', title: 'Secure Medical Records',       desc: 'All records encrypted and accessible only by you and your doctor.' },
  { emoji: '💬', title: 'Chat & Video Consultation',    desc: 'Real-time messaging and HD video calls with your doctor.' },
];

const WHY = [
  { emoji: '✅', title: 'Trusted & Verified Doctors',  desc: 'All doctors are certified, licensed and background-verified.',    color: '#276749', bg: '#f0fff4', border: '#9ae6b4' },
  { emoji: '⚡', title: 'Fast & Convenient Access',    desc: 'Get a consultation within minutes — no waiting rooms, no travel.', color: '#744210', bg: '#fffbeb', border: '#f6e05e' },
  { emoji: '🖥️', title: 'User-Friendly Interface',     desc: 'Simple, clean design built for patients of all age groups.',       color: '#2b6cb0', bg: '#ebf8ff', border: '#90cdf4' },
  { emoji: '🔐', title: 'Secure & Private Data',       desc: 'End-to-end encryption keeps your personal health data safe.',      color: '#6b46c1', bg: '#faf5ff', border: '#d6bcfa' },
  { emoji: '💰', title: 'Affordable Healthcare',       desc: 'Quality care at a fraction of traditional clinic costs.',           color: '#c05621', bg: '#fff5f0', border: '#fbd38d' },
];

const OfferSection = () => {
  const [offerRef, offerVisible] = useInView(0.1);
  const [whyRef,   whyVisible]   = useInView(0.1);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', marginBottom: '56px' }}>

      {/* What We Offer */}
      <div ref={offerRef}>
        <div style={anim.sectionHead}>
          <span style={anim.blueDot} />
          <h3 style={anim.headTitle}>💡 What We Offer</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {OFFERS.map((item, i) => (
            <div
              key={i}
              style={{
                ...anim.offerItem,
                opacity:   offerVisible ? 1 : 0,
                transform: offerVisible ? 'translateX(0)' : 'translateX(-40px)',
                transition: `opacity 0.5s ease ${i * 0.1}s, transform 0.5s ease ${i * 0.1}s`,
              }}
            >
              <div style={anim.offerEmoji}>{item.emoji}</div>
              <div>
                <p style={anim.offerTitle}>{item.title}</p>
                <p style={anim.offerDesc}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Why Choose Us */}
      <div ref={whyRef}>
        <div style={anim.sectionHead}>
          <span style={{ ...anim.blueDot, background: '#38a169' }} />
          <h3 style={anim.headTitle}>❤️ Why Choose Us</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {WHY.map((item, i) => (
            <div
              key={i}
              style={{
                ...anim.whyCard,
                background:  item.bg,
                borderLeft:  `4px solid ${item.border}`,
                opacity:     whyVisible ? 1 : 0,
                transform:   whyVisible ? 'translateX(0) scale(1)' : 'translateX(40px) scale(0.95)',
                transition:  `opacity 0.5s ease ${i * 0.12}s, transform 0.5s ease ${i * 0.12}s`,
              }}
            >
              <div style={{ fontSize: '26px', flexShrink: 0 }}>{item.emoji}</div>
              <div>
                <p style={{ fontSize: '14px', fontWeight: '700', color: item.color, marginBottom: '3px' }}>{item.title}</p>
                <p style={{ fontSize: '12px', color: '#718096', lineHeight: '1.6' }}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

const anim = {
  sectionHead: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', paddingBottom: '12px', borderBottom: '2px solid var(--gray-light)' },
  blueDot:     { width: '12px', height: '12px', borderRadius: '50%', background: '#2b6cb0', flexShrink: 0 },
  headTitle:   { fontSize: '18px', fontWeight: '700', color: 'var(--text)' },
  offerItem:   { display: 'flex', alignItems: 'flex-start', gap: '14px', padding: '14px 16px', background: 'white', borderRadius: '10px', border: '1px solid var(--gray-light)', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' },
  offerEmoji:  { fontSize: '22px', flexShrink: 0, marginTop: '2px' },
  offerTitle:  { fontSize: '14px', fontWeight: '700', color: 'var(--text)', marginBottom: '2px' },
  offerDesc:   { fontSize: '12px', color: 'var(--gray-dark)', lineHeight: '1.6' },
  whyCard:     { display: 'flex', alignItems: 'flex-start', gap: '14px', padding: '16px 18px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
};

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div>
      <Navbar />
      
      {/* Hero Section */}
      <section style={styles.hero}>
        <div style={styles.container}>
          <div style={styles.heroContent}>
            <div style={styles.heroText} className="fade-in">
              <h1 style={styles.heroTitle}>Quality Healthcare for Rural Communities</h1>
              <p style={styles.heroSubtitle}>Connect with certified doctors remotely through our AI-powered telemedicine platform. Healthcare made accessible, anytime, anywhere.</p>
              <div style={styles.heroButtons}>
                <button onClick={() => navigate('/register')} className="btn btn-primary" style={styles.heroBtn}>Get Started</button>
                <button onClick={() => navigate('/book-appointment')} className="btn btn-secondary" style={styles.heroBtn}>Book Consultation</button>
              </div>
            </div>
            <div style={styles.heroImage}>
              <svg style={styles.illustration} viewBox="0 0 500 500" fill="none">
                <circle cx="250" cy="250" r="200" fill="var(--accent)" opacity="0.2"/>
                <rect x="150" y="150" width="200" height="250" rx="20" fill="white" stroke="var(--primary)" strokeWidth="3"/>
                <circle cx="250" cy="220" r="40" fill="var(--primary)" opacity="0.3"/>
                <path d="M230 220 L245 235 L270 210" stroke="var(--secondary)" strokeWidth="4" strokeLinecap="round"/>
                <rect x="180" y="280" width="140" height="10" rx="5" fill="var(--gray-light)"/>
                <rect x="180" y="310" width="100" height="10" rx="5" fill="var(--gray-light)"/>
                <rect x="180" y="340" width="120" height="10" rx="5" fill="var(--gray-light)"/>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={styles.features}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>Our Features</h2>
          <p style={styles.sectionSubtitle}>Everything you need for quality remote healthcare</p>
          <div style={styles.featureGrid}>
            {[
              { icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z', title: 'Video Consultation', desc: 'Face-to-face consultation with doctors via HD video calls' },
              { icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z', title: 'AI Health Assistant', desc: 'Get instant health advice from our AI-powered assistant' },
              { icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z', title: 'Digital Records', desc: 'Access your medical records anytime, anywhere securely' },
              { icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', title: '24/7 Availability', desc: 'Round-the-clock access to healthcare professionals' },
              { icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z', title: 'Expert Doctors', desc: 'Connect with certified and experienced medical professionals' },
              { icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z', title: 'Secure & Private', desc: 'Your health data is encrypted and completely confidential' },
            ].map((feature, index) => (
              <div key={index} className="card" style={styles.featureCard}>
                <svg style={styles.featureIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.icon} />
                </svg>
                <h3 style={styles.featureTitle}>{feature.title}</h3>
                <p style={styles.featureDesc}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={styles.howItWorks}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>How It Works</h2>
          <div style={styles.stepsGrid}>
            {[
              { step: '1', title: 'Register', desc: 'Create your account in minutes' },
              { step: '2', title: 'Book Appointment', desc: 'Choose a doctor and time slot' },
              { step: '3', title: 'Consult Online', desc: 'Connect via video call' },
              { step: '4', title: 'Get Treatment', desc: 'Receive prescription and care plan' },
            ].map((item, index) => (
              <div key={index} style={styles.step}>
                <div style={styles.stepNumber}>{item.step}</div>
                <h3 style={styles.stepTitle}>{item.title}</h3>
                <p style={styles.stepDesc}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" style={styles.about}>
        <div style={styles.container}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '56px' }}>
            <span style={styles.aboutBadge}>🏥 About Us</span>
            <h2 style={{ fontSize: '38px', fontWeight: '800', color: 'var(--text)', marginBottom: '16px', marginTop: '16px' }}>Transforming Healthcare Delivery</h2>
            <p style={{ fontSize: '16px', color: 'var(--gray-dark)', maxWidth: '680px', margin: '0 auto', lineHeight: '1.8' }}>
              We are a next-generation telemedicine platform dedicated to making quality medical care <strong>accessible, affordable, and convenient</strong> for everyone — anytime, anywhere.
            </p>
          </div>

          {/* Mission / Vision / Commitment */}
          <div style={styles.mvcGrid}>
            {[
              { emoji: '🌍', title: 'Our Mission', color: '#2b6cb0', bg: 'linear-gradient(135deg,#ebf8ff,#bee3f8)', desc: 'To provide seamless, reliable, and accessible healthcare services using technology, ensuring that no one is deprived of medical attention due to distance, time, or cost.' },
              { emoji: '🎯', title: 'Our Vision',  color: '#276749', bg: 'linear-gradient(135deg,#f0fff4,#9ae6b4)', desc: 'To become a trusted global healthcare platform that empowers individuals to take control of their health through digital innovation and smart medical solutions.' },
              { emoji: '🤝', title: 'Our Commitment', color: '#6b46c1', bg: 'linear-gradient(135deg,#faf5ff,#d6bcfa)', desc: 'We prioritize patient safety, data privacy, and high-quality medical support through continuous innovation and improving healthcare accessibility.' },
            ].map((c, i) => (
              <div key={i} style={{ ...styles.mvcCard, background: c.bg, animationDelay: `${i * 0.15}s` }}>
                <div style={{ ...styles.mvcIcon, color: c.color }}>{c.emoji}</div>
                <h3 style={{ fontSize: '17px', fontWeight: '700', color: c.color, marginBottom: '10px' }}>{c.title}</h3>
                <p style={{ fontSize: '13px', color: '#4a5568', lineHeight: '1.8' }}>{c.desc}</p>
              </div>
            ))}
          </div>

          {/* What We Offer + Why Choose Us */}
          <OfferSection navigate={navigate} />

          {/* Stats */}
          <div style={styles.statsRow}>
            {[
              { number: '10,000+', label: 'Patients Served',    emoji: '👥', color: '#2b6cb0' },
              { number: '500+',    label: 'Certified Doctors',  emoji: '👨⚕️', color: '#276749' },
              { number: '50,000+', label: 'Consultations Done', emoji: '📋', color: '#6b46c1' },
              { number: '24/7',    label: 'Support Available',  emoji: '🕐', color: '#c05621' },
            ].map((st, i) => (
              <div key={i} style={{ ...styles.statBox, animationDelay: `${i * 0.1}s` }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>{st.emoji}</div>
                <h3 style={{ fontSize: '30px', fontWeight: '800', color: st.color, marginBottom: '4px' }}>{st.number}</h3>
                <p style={{ fontSize: '13px', color: 'var(--gray-dark)', fontWeight: '500' }}>{st.label}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div style={styles.cta}>
            <h3 style={{ fontSize: '26px', fontWeight: '700', color: 'white', marginBottom: '12px' }}>Ready to experience better healthcare?</h3>
            <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.85)', marginBottom: '28px' }}>Join thousands of patients already using TeleMed RuralCare</p>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button onClick={() => navigate('/register')} className="btn" style={{ background: 'white', color: '#2b6cb0', fontWeight: '700', padding: '14px 32px', fontSize: '15px', borderRadius: '10px' }}>Get Started Free</button>
              <button onClick={() => navigate('/login')} className="btn" style={{ background: 'transparent', color: 'white', border: '2px solid white', fontWeight: '700', padding: '14px 32px', fontSize: '15px', borderRadius: '10px' }}>Login</button>
            </div>
          </div>

        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" style={styles.contact}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>Get In Touch</h2>
          <div style={styles.contactGrid}>
            <div className="card" style={styles.contactCard}>
              <svg style={styles.contactIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <h3 style={styles.contactTitle}>Email</h3>
              <p style={styles.contactText}>support@telemedruralcare.com</p>
            </div>
            <div className="card" style={styles.contactCard}>
              <svg style={styles.contactIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <h3 style={styles.contactTitle}>Phone</h3>
              <p style={styles.contactText}>+1 (800) 123-4567</p>
            </div>
            <div className="card" style={styles.contactCard}>
              <svg style={styles.contactIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <h3 style={styles.contactTitle}>Address</h3>
              <p style={styles.contactText}>123 Healthcare Ave, Medical City</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

const styles = {
  hero: {
    background: 'linear-gradient(135deg, #2E86C1 0%, #58D68D 100%)',
    padding: '80px 24px',
    color: 'white',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  heroContent: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '48px',
    alignItems: 'center',
  },
  heroText: {
    maxWidth: '600px',
  },
  heroTitle: {
    fontSize: '48px',
    fontWeight: '800',
    marginBottom: '24px',
    lineHeight: '1.2',
  },
  heroSubtitle: {
    fontSize: '18px',
    marginBottom: '32px',
    lineHeight: '1.6',
    opacity: 0.95,
  },
  heroButtons: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
  },
  heroBtn: {
    fontSize: '16px',
    padding: '14px 32px',
  },
  heroImage: {
    display: 'flex',
    justifyContent: 'center',
  },
  illustration: {
    width: '100%',
    maxWidth: '400px',
  },
  features: {
    padding: '80px 24px',
  },
  sectionTitle: {
    fontSize: '36px',
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: '16px',
    color: 'var(--text)',
  },
  sectionSubtitle: {
    fontSize: '18px',
    textAlign: 'center',
    color: 'var(--gray-dark)',
    marginBottom: '48px',
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '32px',
  },
  featureCard: {
    textAlign: 'center',
  },
  featureIcon: {
    width: '48px',
    height: '48px',
    color: 'var(--primary)',
    margin: '0 auto 16px',
  },
  featureTitle: {
    fontSize: '20px',
    fontWeight: '600',
    marginBottom: '12px',
    color: 'var(--text)',
  },
  featureDesc: {
    fontSize: '14px',
    color: 'var(--gray-dark)',
    lineHeight: '1.6',
  },
  howItWorks: {
    padding: '80px 24px',
    background: 'white',
  },
  stepsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '32px',
    marginTop: '48px',
  },
  step: {
    textAlign: 'center',
  },
  stepNumber: {
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    background: 'var(--primary)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '24px',
    fontWeight: '700',
    margin: '0 auto 16px',
  },
  stepTitle: {
    fontSize: '20px',
    fontWeight: '600',
    marginBottom: '8px',
    color: 'var(--text)',
  },
  stepDesc: {
    fontSize: '14px',
    color: 'var(--gray-dark)',
  },
  about: {
    padding: '80px 24px',
    background: 'var(--background)',
  },
  aboutBadge: {
    display: 'inline-block',
    background: 'linear-gradient(135deg,#2b6cb0,#4299e1)',
    color: 'white',
    fontSize: '13px',
    fontWeight: '700',
    padding: '7px 20px',
    borderRadius: '20px',
    boxShadow: '0 2px 10px rgba(66,153,225,0.4)',
  },
  mvcGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3,1fr)',
    gap: '24px',
    marginBottom: '56px',
  },
  mvcCard: {
    borderRadius: '16px',
    padding: '28px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.07)',
    transition: 'transform 0.3s, box-shadow 0.3s',
  },
  mvcIcon: {
    fontSize: '36px',
    marginBottom: '14px',
  },
  offerGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '40px',
    marginBottom: '56px',
  },
  sectionHead: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '20px',
    paddingBottom: '12px',
    borderBottom: '2px solid var(--gray-light)',
  },
  sectionHeadDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    background: '#2b6cb0',
    flexShrink: 0,
  },
  sectionHeadTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: 'var(--text)',
  },
  offerList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  offerItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
    padding: '14px 16px',
    background: 'white',
    borderRadius: '10px',
    border: '1px solid var(--gray-light)',
    boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  offerEmoji: {
    fontSize: '22px',
    flexShrink: 0,
    marginTop: '2px',
  },
  offerTitle: {
    fontSize: '14px',
    fontWeight: '700',
    color: 'var(--text)',
    marginBottom: '2px',
  },
  offerDesc: {
    fontSize: '12px',
    color: 'var(--gray-dark)',
    lineHeight: '1.6',
  },
  whyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  whyCard: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
    padding: '16px 18px',
    borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4,1fr)',
    gap: '20px',
    marginBottom: '48px',
  },
  statBox: {
    background: 'white',
    borderRadius: '16px',
    padding: '28px 20px',
    textAlign: 'center',
    boxShadow: '0 4px 16px rgba(0,0,0,0.07)',
    border: '1px solid var(--gray-light)',
    transition: 'transform 0.3s',
  },
  cta: {
    background: 'linear-gradient(135deg,#2b6cb0,#38a169)',
    borderRadius: '20px',
    padding: '48px 32px',
    textAlign: 'center',
    boxShadow: '0 8px 32px rgba(43,108,176,0.3)',
  },
  contact: {
    padding: '80px 24px',
    background: 'white',
  },
  contactGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '32px',
    marginTop: '48px',
  },
  contactCard: {
    textAlign: 'center',
  },
  contactIcon: {
    width: '48px',
    height: '48px',
    color: 'var(--primary)',
    margin: '0 auto 16px',
  },
  contactTitle: {
    fontSize: '18px',
    fontWeight: '600',
    marginBottom: '8px',
    color: 'var(--text)',
  },
  contactText: {
    fontSize: '14px',
    color: 'var(--gray-dark)',
  },
};

export default LandingPage;
