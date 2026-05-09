import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>
          <svg style={styles.logoIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          TeleMed RuralCare
        </Link>

        <div style={styles.desktop}>
          <Link to="/" style={styles.link}>Home</Link>
          <Link to="/#features" style={styles.link}>Features</Link>
          <Link to="/#about" style={styles.link}>About</Link>
          <Link to="/#contact" style={styles.link}>Contact</Link>
          <button onClick={() => navigate('/login')} className="btn btn-outline" style={styles.btnLogin}>Login</button>
          <button onClick={() => navigate('/register')} className="btn btn-primary">Register</button>
        </div>

        <button style={styles.menuBtn} onClick={() => setIsOpen(!isOpen)}>
          <svg style={styles.menuIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
          </svg>
        </button>
      </div>

      {isOpen && (
        <div style={styles.mobile} className="slide-in">
          <Link to="/" style={styles.mobileLink} onClick={() => setIsOpen(false)}>Home</Link>
          <Link to="/#features" style={styles.mobileLink} onClick={() => setIsOpen(false)}>Features</Link>
          <Link to="/#about" style={styles.mobileLink} onClick={() => setIsOpen(false)}>About</Link>
          <Link to="/#contact" style={styles.mobileLink} onClick={() => setIsOpen(false)}>Contact</Link>
          <button onClick={() => { navigate('/login'); setIsOpen(false); }} className="btn btn-outline" style={{width: '100%', marginTop: '10px'}}>Login</button>
          <button onClick={() => { navigate('/register'); setIsOpen(false); }} className="btn btn-primary" style={{width: '100%', marginTop: '10px'}}>Register</button>
        </div>
      )}
    </nav>
  );
};

const styles = {
  nav: {
    background: 'white',
    boxShadow: 'var(--shadow)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '16px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '20px',
    fontWeight: '700',
    color: 'var(--primary)',
    textDecoration: 'none',
  },
  logoIcon: {
    width: '32px',
    height: '32px',
  },
  desktop: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
  },
  link: {
    color: 'var(--text)',
    textDecoration: 'none',
    fontWeight: '500',
    transition: 'color 0.3s',
  },
  btnLogin: {
    marginLeft: '16px',
  },
  menuBtn: {
    display: 'none',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
  },
  menuIcon: {
    width: '28px',
    height: '28px',
    color: 'var(--text)',
  },
  mobile: {
    display: 'flex',
    flexDirection: 'column',
    padding: '16px 24px',
    background: 'white',
    borderTop: '1px solid var(--gray-light)',
  },
  mobileLink: {
    padding: '12px 0',
    color: 'var(--text)',
    textDecoration: 'none',
    fontWeight: '500',
  },
};

const mediaQuery = `
  @media (max-width: 768px) {
    nav > div > div:nth-child(2) {
      display: none !important;
    }
    nav > div > button {
      display: block !important;
    }
  }
`;

const styleSheet = document.createElement("style");
styleSheet.innerText = mediaQuery;
document.head.appendChild(styleSheet);

export default Navbar;
