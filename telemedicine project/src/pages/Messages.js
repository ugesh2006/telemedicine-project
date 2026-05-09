import React, { useState, useEffect, useRef, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import { getConversations, getMessages, sendMessage, getAppointments, getUser } from '../services/api';

const formatTime = (d) => {
  if (!d) return '';
  const date = new Date(d);
  const now = new Date();
  const diff = now - date;
  if (diff < 86400000) return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  if (diff < 172800000) return 'Yesterday';
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

const Messages = () => {
  const user = getUser();
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const bottomRef = useRef(null);
  const pollRef = useRef(null);
  const selectedRef = useRef(null);

  // keep ref in sync so interval always has latest selectedUser
  useEffect(() => { selectedRef.current = selectedUser; }, [selectedUser]);

  const loadConversations = useCallback(async () => {
    try {
      const [convos, appointments] = await Promise.all([
        getConversations().catch(() => []),
        getAppointments().catch(() => []),
      ]);

      // Add confirmed appointment contacts not already in convos
      const convoIds = new Set(convos.map((c) => String(c.other_user_id)));
      const extra = [];

      if (user?.role === 'patient') {
        appointments
          .filter((a) => a.status === 'confirmed' && !convoIds.has(String(a.doctor_user_id)))
          .forEach((a) => {
            extra.push({
              other_user_id: a.doctor_user_id,
              other_user_name: a.doctor_name,
              other_user_role: 'doctor',
              last_message: `Appointment confirmed on ${new Date(a.appointment_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}`,
              last_time: a.updated_at,
              unread_count: 0,
              from_appointment: true,
            });
          });
      }

      setConversations([...convos, ...extra]);
    } catch (err) {}
  }, [user]);

  const loadMessages = useCallback(async (userId) => {
    if (!userId) return;
    try {
      const msgs = await getMessages(userId);
      setMessages(msgs);
    } catch (err) {}
  }, []);

  // Initial load
  useEffect(() => {
    loadConversations();
  }, []);

  // When selectedUser changes — load messages + start polling
  useEffect(() => {
    if (!selectedUser) return;
    setLoadingMsgs(true);
    loadMessages(selectedUser.other_user_id).finally(() => setLoadingMsgs(false));

    clearInterval(pollRef.current);
    pollRef.current = setInterval(() => {
      if (selectedRef.current) {
        loadMessages(selectedRef.current.other_user_id);
        loadConversations();
      }
    }, 3000);

    return () => clearInterval(pollRef.current);
  }, [selectedUser?.other_user_id]);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !selectedUser || sending) return;
    const text = input.trim();
    setInput('');
    setSending(true);

    // Optimistic UI
    const optimistic = {
      id: `opt_${Date.now()}`,
      sender_id: user.id,
      receiver_id: selectedUser.other_user_id,
      message: text,
      created_at: new Date().toISOString(),
      sender_name: user.fullName,
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      await sendMessage(selectedUser.other_user_id, text);
      // Refresh real messages
      await loadMessages(selectedUser.other_user_id);
      await loadConversations();
    } catch (err) {
      // Remove optimistic on failure
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
      alert('Failed to send message: ' + err.message);
    } finally {
      setSending(false);
    }
  };

  const handleSelectUser = (convo) => {
    setSelectedUser(convo);
    setMessages([]);
    // Mark as read in UI
    setConversations((prev) =>
      prev.map((c) => c.other_user_id === convo.other_user_id ? { ...c, unread_count: 0 } : c)
    );
  };

  const filtered = conversations.filter((c) =>
    (c.other_user_name || '').toLowerCase().includes(search.toLowerCase())
  );

  const getInitial = (name) => (name || '?').replace('Dr. ', '').charAt(0).toUpperCase();
  const getColor = (role) => role === 'doctor' ? '#2b6cb0' : '#38a169';

  const totalUnread = conversations.reduce((sum, c) => sum + (Number(c.unread_count) || 0), 0);

  return (
    <div style={s.page}>
      <Sidebar role={user?.role || 'patient'} />
      <main style={s.main}>

        {/* Unread alert banner */}
        {totalUnread > 0 && !selectedUser && (
          <div style={s.unreadBanner}>
            <span>💬 You have <strong>{totalUnread}</strong> unread message{totalUnread > 1 ? 's' : ''} — select a conversation below to read.</span>
          </div>
        )}

        <div style={s.layout}>

          {/* ── LEFT: Conversations ── */}
          <div style={s.leftPanel}>
            <div style={s.leftTop}>
              <h2 style={s.leftTitle}>💬 Messages</h2>
              <input
                className="input"
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>

            <div style={s.convoList}>
              {filtered.length === 0 ? (
                <div style={s.emptyConvo}>
                  <p style={{ fontSize: '32px' }}>💬</p>
                  <p style={{ fontSize: '13px', color: 'var(--gray-dark)', textAlign: 'center', marginTop: '8px' }}>
                    {user?.role === 'patient'
                      ? 'Conversations with doctors who confirm your appointments will appear here.'
                      : 'Patient messages will appear here after you confirm appointments.'}
                  </p>
                </div>
              ) : filtered.map((c) => {
                const isActive = selectedUser?.other_user_id === c.other_user_id;
                return (
                  <div
                    key={c.other_user_id}
                    style={{ ...s.convoItem, background: isActive ? '#ebf8ff' : 'white', borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent' }}
                    onClick={() => handleSelectUser(c)}
                  >
                    <div style={{ ...s.avatar, background: getColor(c.other_user_role), width: '46px', height: '46px', fontSize: '18px' }}>
                      {getInitial(c.other_user_name)}
                    </div>
                    <div style={s.convoInfo}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <p style={s.convoName}>{c.other_user_name}</p>
                        <span style={s.convoTime}>{formatTime(c.last_time)}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <p style={s.convoLast}>{c.last_message || 'Start a conversation'}</p>
                        {c.unread_count > 0 && <span style={s.badge}>{c.unread_count}</span>}
                      </div>
                      {c.from_appointment && (
                        <span style={s.aptTag}>✅ Confirmed Appointment</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── RIGHT: Chat Window ── */}
          {selectedUser ? (
            <div style={s.chatPanel}>
              {/* Header */}
              <div style={s.chatHeader}>
                <div style={{ ...s.avatar, background: getColor(selectedUser.other_user_role), width: '44px', height: '44px', fontSize: '18px' }}>
                  {getInitial(selectedUser.other_user_name)}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={s.chatName}>{selectedUser.other_user_name}</p>
                  <p style={s.chatRole}>{selectedUser.other_user_role === 'doctor' ? '👨⚕️ Doctor' : '🏥 Patient'}</p>
                </div>
                <div style={s.liveBadge}>🔴 Live</div>
              </div>

              {/* Messages Area */}
              <div style={s.msgArea}>
                {loadingMsgs ? (
                  <p style={{ textAlign: 'center', color: 'var(--gray-dark)', margin: 'auto' }}>Loading messages...</p>
                ) : messages.length === 0 ? (
                  <div style={{ textAlign: 'center', margin: 'auto' }}>
                    <p style={{ fontSize: '40px', marginBottom: '8px' }}>👋</p>
                    <p style={{ fontSize: '14px', color: 'var(--gray-dark)' }}>Say hello to {selectedUser.other_user_name}!</p>
                  </div>
                ) : messages.map((msg, i) => {
                  const isMe = Number(msg.sender_id) === Number(user.id);
                  return (
                    <div key={msg.id || i} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', marginBottom: '12px', alignItems: 'flex-end', gap: '8px' }}>
                      {!isMe && (
                        <div style={{ ...s.avatar, width: '30px', height: '30px', fontSize: '12px', background: getColor(selectedUser.other_user_role), flexShrink: 0 }}>
                          {getInitial(msg.sender_name)}
                        </div>
                      )}
                      <div style={{ maxWidth: '65%' }}>
                        <div style={{
                          padding: '10px 14px',
                          borderRadius: isMe ? '18px 18px 4px 18px' : '4px 18px 18px 18px',
                          background: isMe ? 'var(--primary)' : 'white',
                          color: isMe ? 'white' : 'var(--text)',
                          border: isMe ? 'none' : '1px solid var(--gray-light)',
                          boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                          opacity: msg.id?.toString().startsWith('opt_') ? 0.7 : 1,
                        }}>
                          <p style={{ fontSize: '14px', lineHeight: '1.5', margin: 0 }}>{msg.message}</p>
                        </div>
                        <p style={{ fontSize: '11px', color: '#a0aec0', marginTop: '3px', textAlign: isMe ? 'right' : 'left' }}>
                          {formatTime(msg.created_at)}
                          {msg.id?.toString().startsWith('opt_') && ' · sending...'}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div style={s.inputRow}>
                <input
                  className="input"
                  type="text"
                  placeholder={`Message ${selectedUser.other_user_name}...`}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                  style={{ flex: 1 }}
                  autoFocus
                />
                <button
                  className="btn btn-primary"
                  onClick={handleSend}
                  disabled={sending || !input.trim()}
                  style={{ width: '48px', height: '48px', padding: 0, fontSize: '20px', flexShrink: 0 }}
                >
                  ➤
                </button>
              </div>
            </div>
          ) : (
            <div style={{ ...s.chatPanel, alignItems: 'center', justifyContent: 'center', display: 'flex', flexDirection: 'column' }}>
              <p style={{ fontSize: '48px', marginBottom: '12px' }}>💬</p>
              <p style={{ fontSize: '16px', color: 'var(--gray-dark)' }}>Select a conversation to start chatting</p>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

const s = {
  page: { display: 'flex', background: 'var(--background)', minHeight: '100vh' },
  main: { marginLeft: '260px', padding: '24px', width: 'calc(100% - 260px)' },
  unreadBanner: { background: '#ebf8ff', border: '1.5px solid #90cdf4', color: '#2b6cb0', padding: '12px 20px', borderRadius: '10px', fontSize: '14px', fontWeight: '500', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' },
  layout: { display: 'grid', gridTemplateColumns: '320px 1fr', gap: '20px', height: 'calc(100vh - 80px)' },

  leftPanel: { background: 'white', borderRadius: '12px', boxShadow: 'var(--shadow)', display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  leftTop: { padding: '20px', borderBottom: '1px solid var(--gray-light)' },
  leftTitle: { fontSize: '20px', fontWeight: '700', color: 'var(--text)', marginBottom: '12px' },
  convoList: { flex: 1, overflowY: 'auto' },
  emptyConvo: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 20px' },

  convoItem: { display: 'flex', gap: '12px', padding: '14px 16px', cursor: 'pointer', borderBottom: '1px solid var(--gray-light)', transition: 'background 0.15s' },
  avatar: { borderRadius: '50%', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', flexShrink: 0 },
  convoInfo: { flex: 1, minWidth: 0 },
  convoName: { fontSize: '14px', fontWeight: '600', color: 'var(--text)' },
  convoTime: { fontSize: '11px', color: 'var(--gray-dark)', flexShrink: 0 },
  convoLast: { fontSize: '12px', color: 'var(--gray-dark)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 },
  badge: { minWidth: '20px', height: '20px', borderRadius: '10px', background: 'var(--primary)', color: 'white', fontSize: '11px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 5px', flexShrink: 0 },
  aptTag: { fontSize: '11px', color: '#276749', background: '#f0fff4', padding: '2px 8px', borderRadius: '10px', display: 'inline-block', marginTop: '4px' },

  chatPanel: { background: 'white', borderRadius: '12px', boxShadow: 'var(--shadow)', display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  chatHeader: { display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px', borderBottom: '1px solid var(--gray-light)', background: 'white' },
  chatName: { fontSize: '16px', fontWeight: '700', color: 'var(--text)', marginBottom: '2px' },
  chatRole: { fontSize: '12px', color: 'var(--gray-dark)' },
  liveBadge: { fontSize: '12px', color: '#c53030', fontWeight: '600', background: '#fff5f5', padding: '4px 12px', borderRadius: '20px' },

  msgArea: { flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column' },
  inputRow: { display: 'flex', gap: '10px', padding: '16px 20px', borderTop: '1px solid var(--gray-light)', background: 'white' },
};

export default Messages;
