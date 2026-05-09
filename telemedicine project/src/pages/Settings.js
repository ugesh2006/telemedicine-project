import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';

const Settings = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState('english');
  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    push: true,
  });

  return (
    <div style={styles.container}>
      <Sidebar role="patient" />
      <main style={styles.main}>
        <div style={styles.header}>
          <h1 style={styles.title}>Settings</h1>
        </div>

        <div style={styles.settingsGrid}>
          <div className="card">
            <h3 style={styles.cardTitle}>Appearance</h3>
            <div style={styles.settingItem}>
              <div>
                <h4 style={styles.settingLabel}>Dark Mode</h4>
                <p style={styles.settingDesc}>Enable dark theme for better viewing at night</p>
              </div>
              <label style={styles.toggle}>
                <input
                  type="checkbox"
                  checked={darkMode}
                  onChange={(e) => setDarkMode(e.target.checked)}
                  style={styles.toggleInput}
                />
                <span style={styles.toggleSlider}></span>
              </label>
            </div>
          </div>

          <div className="card">
            <h3 style={styles.cardTitle}>Language</h3>
            <div style={styles.settingItem}>
              <div style={{flex: 1}}>
                <h4 style={styles.settingLabel}>Select Language</h4>
                <p style={styles.settingDesc}>Choose your preferred language</p>
              </div>
              <select
                className="input"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                style={styles.select}
              >
                <option value="english">English</option>
                <option value="spanish">Spanish</option>
                <option value="french">French</option>
                <option value="german">German</option>
              </select>
            </div>
          </div>

          <div className="card">
            <h3 style={styles.cardTitle}>Notifications</h3>
            <div style={styles.settingsList}>
              <div style={styles.settingItem}>
                <div>
                  <h4 style={styles.settingLabel}>Email Notifications</h4>
                  <p style={styles.settingDesc}>Receive notifications via email</p>
                </div>
                <label style={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={notifications.email}
                    onChange={(e) => setNotifications({...notifications, email: e.target.checked})}
                    style={styles.toggleInput}
                  />
                  <span style={styles.toggleSlider}></span>
                </label>
              </div>

              <div style={styles.settingItem}>
                <div>
                  <h4 style={styles.settingLabel}>SMS Notifications</h4>
                  <p style={styles.settingDesc}>Receive notifications via SMS</p>
                </div>
                <label style={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={notifications.sms}
                    onChange={(e) => setNotifications({...notifications, sms: e.target.checked})}
                    style={styles.toggleInput}
                  />
                  <span style={styles.toggleSlider}></span>
                </label>
              </div>

              <div style={styles.settingItem}>
                <div>
                  <h4 style={styles.settingLabel}>Push Notifications</h4>
                  <p style={styles.settingDesc}>Receive push notifications</p>
                </div>
                <label style={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={notifications.push}
                    onChange={(e) => setNotifications({...notifications, push: e.target.checked})}
                    style={styles.toggleInput}
                  />
                  <span style={styles.toggleSlider}></span>
                </label>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={styles.cardTitle}>Privacy</h3>
            <div style={styles.settingsList}>
              <button className="btn btn-outline" style={styles.privacyBtn}>
                <svg style={styles.btnIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Privacy Policy
              </button>
              <button className="btn btn-outline" style={styles.privacyBtn}>
                <svg style={styles.btnIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Terms of Service
              </button>
              <button className="btn btn-outline" style={styles.privacyBtn}>
                <svg style={styles.btnIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                About Us
              </button>
            </div>
          </div>

          <div className="card">
            <h3 style={styles.cardTitle}>Account Actions</h3>
            <div style={styles.settingsList}>
              <button className="btn btn-outline" style={styles.actionBtn}>Export Data</button>
              <button className="btn" style={{...styles.actionBtn, background: 'var(--danger)', color: 'white'}}>Delete Account</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    background: 'var(--background)',
    minHeight: '100vh',
  },
  main: {
    marginLeft: '260px',
    padding: '32px',
    width: 'calc(100% - 260px)',
  },
  header: {
    marginBottom: '32px',
  },
  title: {
    fontSize: '28px',
    fontWeight: '700',
    color: 'var(--text)',
  },
  settingsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '24px',
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: 'var(--text)',
    marginBottom: '20px',
  },
  settingsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  settingItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
  },
  settingLabel: {
    fontSize: '15px',
    fontWeight: '600',
    color: 'var(--text)',
    marginBottom: '4px',
  },
  settingDesc: {
    fontSize: '13px',
    color: 'var(--gray-dark)',
  },
  toggle: {
    position: 'relative',
    display: 'inline-block',
    width: '50px',
    height: '26px',
    flexShrink: 0,
  },
  toggleInput: {
    opacity: 0,
    width: 0,
    height: 0,
  },
  toggleSlider: {
    position: 'absolute',
    cursor: 'pointer',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'var(--gray)',
    transition: '0.4s',
    borderRadius: '26px',
  },
  select: {
    width: '200px',
  },
  privacyBtn: {
    width: '100%',
    justifyContent: 'flex-start',
  },
  btnIcon: {
    width: '20px',
    height: '20px',
  },
  actionBtn: {
    width: '100%',
  },
};

const toggleStyles = `
  input:checked + span {
    background-color: var(--primary);
  }
  input:checked + span:before {
    transform: translateX(24px);
  }
  span:before {
    position: absolute;
    content: "";
    height: 20px;
    width: 20px;
    left: 3px;
    bottom: 3px;
    background-color: white;
    transition: 0.4s;
    border-radius: 50%;
  }
`;

const styleSheet = document.createElement("style");
styleSheet.innerText = toggleStyles;
document.head.appendChild(styleSheet);

export default Settings;
