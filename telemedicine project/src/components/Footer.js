import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        <div style={styles.grid}>
          <div>
            <h3 style={styles.title}>TeleMed RuralCare</h3>
            <p style={styles.text}>Connecting rural patients with quality healthcare through AI-powered telemedicine.</p>
          </div>
          <div>
            <h4 style={styles.heading}>Quick Links</h4>
            <Link to="/" style={styles.link}>Home</Link>
            <Link to="/#features" style={styles.link}>Features</Link>
            <Link to="/#about" style={styles.link}>About Us</Link>
            <Link to="/book-appointment" style={styles.link}>Book Appointment</Link>
          </div>
          <div>
            <h4 style={styles.heading}>Support</h4>
            <Link to="/#contact" style={styles.link}>Contact Us</Link>
            <Link to="/help" style={styles.link}>Help Center</Link>
            <Link to="/privacy" style={styles.link}>Privacy Policy</Link>
            <Link to="/terms" style={styles.link}>Terms of Service</Link>
          </div>
          <div>
            <h4 style={styles.heading}>Contact</h4>
            <p style={styles.text}>Email: support@telemedruralcare.com</p>
            <p style={styles.text}>Phone: +1 (800) 123-4567</p>
            <p style={styles.text}>Available 24/7</p>
          </div>
        </div>
        <div style={styles.bottom}>
          <p style={styles.copyright}>© 2024 TeleMed RuralCare. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

const styles = {
  footer: {
    background: 'var(--text)',
    color: 'white',
    padding: '48px 24px 24px',
    marginTop: '80px',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '32px',
    marginBottom: '32px',
  },
  title: {
    fontSize: '20px',
    fontWeight: '700',
    marginBottom: '12px',
    color: 'var(--accent)',
  },
  heading: {
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '16px',
  },
  text: {
    fontSize: '14px',
    color: 'var(--gray-light)',
    marginBottom: '8px',
    lineHeight: '1.6',
  },
  link: {
    display: 'block',
    color: 'var(--gray-light)',
    textDecoration: 'none',
    fontSize: '14px',
    marginBottom: '8px',
    transition: 'color 0.3s',
  },
  bottom: {
    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
    paddingTop: '24px',
    textAlign: 'center',
  },
  copyright: {
    fontSize: '14px',
    color: 'var(--gray-light)',
  },
};

export default Footer;
