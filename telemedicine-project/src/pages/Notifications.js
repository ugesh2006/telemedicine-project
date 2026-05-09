import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { getNotifications, markNotificationRead, getUser } from '../services/api';

const formatDate = (d) => {
  if (!d) return '';
  return new Date(d).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

const formatMessage = (msg) => {
  if (!msg) return '';
  // Fix raw JS Date strings like "Tue Apr 07 2026 00:00:00 GMT+0530 (India Standard Time)"
  return msg.replace(
    /\w{3} \w{3} \d{2} \d{4} \d{2}:\d{2}:\d{2} GMT[+\-]\d{4} \([^)]+\)/g,
    (match) => new Date(match).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  ).replace(
    /(\d{4}-\d{2}-\d{2})/g,
    (match) => new Date(match).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  );
};

const getTypeInfo = (title = '') => {
  const t = title.toLowerCase();
  if (t.includes('confirm')) return { icon: '✅', color: '#38a169', bg: '#f0fff4', border: '#9ae6b4' };
  if (t.includes('declin') || t.includes('cancel')) return { icon: '❌', color: '#c53030', bg: '#fff5f5', border: '#feb2b2' };
  if (t.includes('book')) return { icon: '📅', color: '#2b6cb0', bg: '#ebf8ff', border: '#90cdf4' };
  if (t.includes('message')) return { icon: '💬', color: '#805ad5', bg: '#faf5ff', border: '#d6bcfa' };
  return { icon: '🔔', color: '#d69e2e', bg: '#fffbeb', border: '#f6e05e' };
};

const Notifications = () => {
  const user = getUser();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getNotifications()
      .then(setNotifications)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleMarkRead = async (id) => {
    await markNotificationRead(id).catch(() => {});
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: 1 } : n));
  };

  const handleMarkAll = async () => {
    const unread = notifications.filter((n) => !n.is_read);
    await Promise.all(unread.map((n) => markNotificationRead(n.id).catch(() => {})));
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div style={s.container}>
      <Sidebar role={user?.role || 'patient'} />
      <main style={s.main}>

        {/* Header */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>🔔 Notifications</h1>
            <p style={s.sub}>{unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}</p>
          </div>
          {unreadCount > 0 && (
            <button className="btn btn-outline" style={{ fontSize: '13px' }} onClick={handleMarkAll}>
              ✓ Mark All as Read
            </button>
          )}
        </div>

        {/* List */}
        {loading ? (
          <div style={s.emptyBox}><p style={{ fontSize: '36px' }}>⏳</p><p style={s.emptyText}>Loading...</p></div>
        ) : notifications.length === 0 ? (
          <div style={s.emptyBox}>
            <p style={{ fontSize: '48px', marginBottom: '12px' }}>🔔</p>
            <p style={s.emptyText}>No notifications yet.</p>
          </div>
        ) : (
          <div style={s.list}>
            {notifications.map((n) => {
              const { icon, color, bg, border } = getTypeInfo(n.title);
              const isUnread = !n.is_read;
              return (
                <div
                  key={n.id}
                  style={{ ...s.card, background: isUnread ? bg : 'white', borderLeft: `4px solid ${isUnread ? color : '#e2e8f0'}` }}
                  onClick={() => isUnread && handleMarkRead(n.id)}
                >
                  <div style={{ ...s.iconBox, background: color + '18', color }}>
                    <span style={{ fontSize: '22px' }}>{icon}</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <p style={{ ...s.notifTitle, color: isUnread ? color : 'var(--text)' }}>{n.title}</p>
                      {isUnread && <span style={{ ...s.unreadBadge, background: color }}>New</span>}
                    </div>
                    <p style={s.notifMsg}>{formatMessage(n.message)}</p>
                    <p style={s.notifTime}>{formatDate(n.created_at)}</p>
                  </div>
                </div>
              );
            })}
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
  list: { display: 'flex', flexDirection: 'column', gap: '12px' },
  card: { display: 'flex', gap: '16px', alignItems: 'flex-start', background: 'white', borderRadius: '12px', padding: '18px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', cursor: 'pointer', transition: 'box-shadow 0.2s' },
  iconBox: { width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  notifTitle: { fontSize: '15px', fontWeight: '700' },
  notifMsg: { fontSize: '13px', color: 'var(--gray-dark)', lineHeight: '1.6', marginBottom: '6px' },
  notifTime: { fontSize: '11px', color: '#a0aec0' },
  unreadBadge: { fontSize: '10px', fontWeight: '700', color: 'white', padding: '2px 8px', borderRadius: '10px', flexShrink: 0 },
  emptyBox: { textAlign: 'center', padding: '80px 0' },
  emptyText: { fontSize: '15px', color: 'var(--gray-dark)', marginTop: '8px' },
};

export default Notifications;
