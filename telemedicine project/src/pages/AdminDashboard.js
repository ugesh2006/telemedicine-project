import React from 'react';
import Sidebar from '../components/Sidebar';

const AdminDashboard = () => {
  return (
    <div style={styles.container}>
      <Sidebar role="admin" />
      <main style={styles.main}>
        <div style={styles.header}>
          <h1 style={styles.title}>Admin Dashboard</h1>
        </div>

        <div style={styles.grid}>
          <div className="card" style={styles.statCard}>
            <div style={{...styles.statIcon, background: 'rgba(46, 134, 193, 0.1)'}}>
              <svg style={{...styles.icon, color: 'var(--primary)'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div>
              <p style={styles.statLabel}>Total Patients</p>
              <h3 style={styles.statValue}>2,543</h3>
            </div>
          </div>

          <div className="card" style={styles.statCard}>
            <div style={{...styles.statIcon, background: 'rgba(88, 214, 141, 0.1)'}}>
              <svg style={{...styles.icon, color: 'var(--secondary)'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <p style={styles.statLabel}>Total Doctors</p>
              <h3 style={styles.statValue}>187</h3>
            </div>
          </div>

          <div className="card" style={styles.statCard}>
            <div style={{...styles.statIcon, background: 'rgba(243, 156, 18, 0.1)'}}>
              <svg style={{...styles.icon, color: 'var(--warning)'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <p style={styles.statLabel}>Total Appointments</p>
              <h3 style={styles.statValue}>8,921</h3>
            </div>
          </div>

          <div className="card" style={styles.statCard}>
            <div style={{...styles.statIcon, background: 'rgba(46, 204, 113, 0.1)'}}>
              <svg style={{...styles.icon, color: 'var(--success)'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p style={styles.statLabel}>Revenue</p>
              <h3 style={styles.statValue}>$45,231</h3>
            </div>
          </div>
        </div>

        <div style={styles.contentGrid}>
          <div className="card">
            <h2 style={styles.cardTitle}>Recent Doctors</h2>
            <div style={styles.tableContainer}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Name</th>
                    <th style={styles.th}>Specialty</th>
                    <th style={styles.th}>Patients</th>
                    <th style={styles.th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: 'Dr. Sarah Johnson', specialty: 'Cardiology', patients: 45, status: 'Active' },
                    { name: 'Dr. Michael Chen', specialty: 'Neurology', patients: 38, status: 'Active' },
                    { name: 'Dr. Emily Davis', specialty: 'Dermatology', patients: 52, status: 'Active' },
                    { name: 'Dr. James Wilson', specialty: 'Pediatrics', patients: 61, status: 'Active' },
                  ].map((doctor, index) => (
                    <tr key={index}>
                      <td style={styles.td}>{doctor.name}</td>
                      <td style={styles.td}>{doctor.specialty}</td>
                      <td style={styles.td}>{doctor.patients}</td>
                      <td style={styles.td}>
                        <span style={styles.activeBadge}>{doctor.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2 style={styles.cardTitle}>System Overview</h2>
            <div style={styles.overviewList}>
              {[
                { label: 'Server Status', value: 'Online', color: 'var(--success)' },
                { label: 'Database', value: 'Healthy', color: 'var(--success)' },
                { label: 'Active Sessions', value: '234', color: 'var(--primary)' },
                { label: 'Storage Used', value: '67%', color: 'var(--warning)' },
              ].map((item, index) => (
                <div key={index} style={styles.overviewItem}>
                  <span style={styles.overviewLabel}>{item.label}</span>
                  <span style={{...styles.overviewValue, color: item.color}}>{item.value}</span>
                </div>
              ))}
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
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '24px',
    marginBottom: '32px',
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  statIcon: {
    width: '56px',
    height: '56px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: '28px',
    height: '28px',
  },
  statLabel: {
    fontSize: '13px',
    color: 'var(--gray-dark)',
    marginBottom: '4px',
  },
  statValue: {
    fontSize: '28px',
    fontWeight: '700',
    color: 'var(--text)',
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '24px',
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: 'var(--text)',
    marginBottom: '20px',
  },
  tableContainer: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    textAlign: 'left',
    padding: '12px',
    fontSize: '13px',
    fontWeight: '600',
    color: 'var(--gray-dark)',
    borderBottom: '2px solid var(--gray-light)',
  },
  td: {
    padding: '12px',
    fontSize: '14px',
    color: 'var(--text)',
    borderBottom: '1px solid var(--gray-light)',
  },
  activeBadge: {
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '500',
    background: 'var(--success)',
    color: 'white',
  },
  overviewList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  overviewItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px',
    background: 'var(--background)',
    borderRadius: '8px',
  },
  overviewLabel: {
    fontSize: '14px',
    color: 'var(--gray-dark)',
  },
  overviewValue: {
    fontSize: '16px',
    fontWeight: '600',
  },
};

export default AdminDashboard;
