const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// ─── Mock Data ────────────────────────────────────────────
const MOCK_USERS = [
  { id: 1, fullName: 'Admin User',      email: 'admin@telemed.com',   password: 'admin123',   role: 'admin',   phone: '0000000000', photo: null },
  { id: 2, fullName: 'Dr. Sarah Johnson', email: 'sarah@telemed.com', password: 'password',   role: 'doctor',  phone: '9876543210', photo: null },
  { id: 3, fullName: 'Dr. Michael Chen',  email: 'michael@telemed.com',password: 'password',  role: 'doctor',  phone: '9876543211', photo: null },
  { id: 4, fullName: 'Test Patient',    email: 'patient@telemed.com', password: 'password',   role: 'patient', phone: '9876543212', photo: null },
];

const MOCK_DOCTORS = [
  { id: 1, user_id: 2, full_name: 'Dr. Sarah Johnson',  email: 'sarah@telemed.com',   phone: '9876543210', specialty: 'General Physician', experience: '15 years', rating: 4.8, available_slots: '10:00 AM,2:00 PM,4:00 PM', photo: null },
  { id: 2, user_id: 3, full_name: 'Dr. Michael Chen',   email: 'michael@telemed.com', phone: '9876543211', specialty: 'Cardiologist',       experience: '12 years', rating: 4.9, available_slots: '9:00 AM,11:00 AM,3:00 PM',  photo: null },
  { id: 3, user_id: 5, full_name: 'Dr. Emily Davis',    email: 'emily@telemed.com',   phone: '9876543213', specialty: 'Dermatologist',      experience: '10 years', rating: 4.7, available_slots: '10:30 AM,1:00 PM,5:00 PM', photo: null },
];

const MOCK_APPOINTMENTS = [
  { id: 1, doctor_name: 'Dr. Sarah Johnson', specialty: 'General Physician', appointment_date: '2025-02-10', appointment_time: '10:00 AM', status: 'confirmed',  reason: 'Routine checkup' },
  { id: 2, doctor_name: 'Dr. Michael Chen',  specialty: 'Cardiologist',      appointment_date: '2025-02-15', appointment_time: '9:00 AM',  status: 'pending',    reason: 'Heart checkup' },
];

const MOCK_RECORDS = [
  { id: 1, diagnosis: 'Common Cold', prescription: 'Rest and fluids', notes: 'Follow up in 1 week', created_at: '2025-01-15' },
  { id: 2, diagnosis: 'Hypertension', prescription: 'Amlodipine 5mg', notes: 'Monitor BP daily',   created_at: '2025-01-20' },
];

const MOCK_MESSAGES = {
  conversations: [
    { user_id: 2, full_name: 'Dr. Sarah Johnson', last_message: 'Your prescription is ready.', unread: 1 },
    { user_id: 3, full_name: 'Dr. Michael Chen',  last_message: 'Please come for a follow-up.',  unread: 0 },
  ],
  messages: [
    { id: 1, sender_id: 2, message: 'Hello, how are you feeling today?', created_at: '2025-01-20T10:00:00' },
    { id: 2, sender_id: 4, message: 'Much better, thank you doctor.',    created_at: '2025-01-20T10:05:00' },
  ],
};

const MOCK_NOTIFICATIONS = [
  { id: 1, title: 'Appointment Confirmed', message: 'Your appointment with Dr. Sarah is confirmed.', is_read: 0, created_at: '2025-01-20T09:00:00' },
  { id: 2, title: 'New Message',           message: 'Dr. Michael sent you a message.',               is_read: 1, created_at: '2025-01-19T14:00:00' },
];

// ─── Mock Storage (persists in localStorage) ─────────────
const getMockUsers = () => {
  const stored = localStorage.getItem('mock_users');
  return stored ? JSON.parse(stored) : MOCK_USERS;
};
const saveMockUsers = (users) => localStorage.setItem('mock_users', JSON.stringify(users));

// ─── Backend Health Check ─────────────────────────────────
let backendAvailable = null;

const checkBackend = async () => {
  if (backendAvailable !== null) return backendAvailable;
  try {
    const res = await fetch(`${BASE_URL}/health`, { signal: AbortSignal.timeout(3000) });
    backendAvailable = res.ok;
  } catch {
    backendAvailable = false;
  }
  // Re-check every 30 seconds
  setTimeout(() => { backendAvailable = null; }, 30000);
  return backendAvailable;
};

// ─── Core Fetch ───────────────────────────────────────────
const getToken = () => localStorage.getItem('token');

const headers = (isFormData = false) => {
  const h = { Authorization: `Bearer ${getToken()}` };
  if (!isFormData) h['Content-Type'] = 'application/json';
  return h;
};

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
};

const safeFetch = async (url, options, mockFn) => {
  const isUp = await checkBackend();
  if (isUp) {
    try {
      const res = await fetch(url, options);
      return handleResponse(res);
    } catch {
      // backend went down mid-session, fall through to mock
    }
  }
  if (mockFn) return mockFn();
  throw new Error('Backend unavailable and no mock data for this endpoint.');
};

// ─── AUTH ─────────────────────────────────────────────────
export const registerUser = (formData) =>
  safeFetch(
    `${BASE_URL}/auth/register`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) },
    () => {
      const users = getMockUsers();
      if (users.find((u) => u.email === formData.email))
        throw new Error('Email already registered.');
      const newUser = { id: Date.now(), ...formData, photo: null };
      saveMockUsers([...users, newUser]);
      return { message: 'Registration successful. Please login.' };
    }
  );

export const loginUser = (formData) =>
  safeFetch(
    `${BASE_URL}/auth/login`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) },
    () => {
      const users = getMockUsers();
      const user = users.find((u) => u.email === formData.email && u.password === formData.password);
      if (!user) throw new Error('Invalid email or password.');
      const token = `mock_token_${user.id}_${Date.now()}`;
      return {
        message: 'Login successful.',
        token,
        user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role, phone: user.phone, photo: user.photo },
      };
    }
  );

// ─── DOCTORS ─────────────────────────────────────────────
export const getDoctors = (specialty = '') =>
  safeFetch(
    `${BASE_URL}/doctors${specialty ? `?specialty=${specialty}` : ''}`,
    { headers: headers() },
    () => specialty ? MOCK_DOCTORS.filter((d) => d.specialty === specialty) : MOCK_DOCTORS
  );

// ─── APPOINTMENTS ─────────────────────────────────────────
export const getAppointments = () =>
  safeFetch(`${BASE_URL}/appointments`, { headers: headers() }, () => MOCK_APPOINTMENTS);

export const bookAppointment = (data) =>
  safeFetch(
    `${BASE_URL}/appointments`,
    { method: 'POST', headers: headers(), body: JSON.stringify(data) },
    () => ({ message: 'Appointment booked successfully.', id: Date.now() })
  );

export const updateAppointmentStatus = (id, status) =>
  safeFetch(
    `${BASE_URL}/appointments/${id}/status`,
    { method: 'PUT', headers: headers(), body: JSON.stringify({ status }) },
    () => ({ message: 'Status updated.' })
  );

export const cancelAppointment = (id) =>
  safeFetch(
    `${BASE_URL}/appointments/${id}`,
    { method: 'DELETE', headers: headers() },
    () => ({ message: 'Appointment cancelled.' })
  );

// ─── MEDICAL RECORDS ──────────────────────────────────────
export const getMedicalRecords = () =>
  safeFetch(`${BASE_URL}/records`, { headers: headers() }, () => MOCK_RECORDS);

export const addMedicalRecord = (formData) =>
  safeFetch(
    `${BASE_URL}/records`,
    { method: 'POST', headers: headers(true), body: formData },
    () => ({ message: 'Record added successfully.' })
  );

export const submitConsultationReport = (data) =>
  safeFetch(
    `${BASE_URL}/records`,
    { method: 'POST', headers: headers(), body: JSON.stringify(data) },
    () => ({ message: 'Report submitted.' })
  );

// ─── MESSAGES ─────────────────────────────────────────────
export const getConversations = () =>
  safeFetch(`${BASE_URL}/messages/conversations`, { headers: headers() }, () => MOCK_MESSAGES.conversations);

export const getMessages = (userId) =>
  safeFetch(`${BASE_URL}/messages/${userId}`, { headers: headers() }, () => MOCK_MESSAGES.messages);

export const sendMessage = (receiverId, message) =>
  safeFetch(
    `${BASE_URL}/messages`,
    { method: 'POST', headers: headers(), body: JSON.stringify({ receiverId, message }) },
    () => ({ message: 'Message sent.' })
  );

// ─── USER PROFILE ─────────────────────────────────────────
export const getProfile = () =>
  safeFetch(
    `${BASE_URL}/users/profile`,
    { headers: headers() },
    () => {
      const user = getUser();
      return user || { fullName: 'Mock User', email: 'mock@telemed.com', role: 'patient', phone: '0000000000' };
    }
  );

export const updateProfile = (formData) =>
  safeFetch(
    `${BASE_URL}/users/profile`,
    { method: 'PUT', headers: headers(true), body: formData },
    () => ({ message: 'Profile updated successfully.' })
  );

export const changePassword = (data) =>
  safeFetch(
    `${BASE_URL}/users/change-password`,
    { method: 'PUT', headers: headers(), body: JSON.stringify(data) },
    () => ({ message: 'Password changed successfully.' })
  );

export const getNotifications = () =>
  safeFetch(`${BASE_URL}/users/notifications`, { headers: headers() }, () => MOCK_NOTIFICATIONS);

export const markNotificationRead = (id) =>
  safeFetch(
    `${BASE_URL}/users/notifications/${id}/read`,
    { method: 'PUT', headers: headers() },
    () => ({ message: 'Notification marked as read.' })
  );

export const getDoctorVerification = () =>
  safeFetch(`${BASE_URL}/users/doctor-verification`, { headers: headers() }, () => ({ verification_status: 'pending', is_verified: 0 }));

export const submitDoctorVerification = (formData) =>
  safeFetch(
    `${BASE_URL}/users/doctor-verification`,
    { method: 'POST', headers: headers(true), body: formData },
    () => ({ message: 'Submitted.', verified: false })
  );

// ─── LIVE SESSION ────────────────────────────────────────
export const requestLiveSession = (doctorUserId) =>
  safeFetch(`${BASE_URL}/live/request`, { method: 'POST', headers: headers(), body: JSON.stringify({ doctorUserId }) }, null);

export const acceptLiveSession = (id) =>
  safeFetch(`${BASE_URL}/live/${id}/accept`, { method: 'PUT', headers: headers() }, null);

export const declineLiveSession = (id) =>
  safeFetch(`${BASE_URL}/live/${id}/decline`, { method: 'PUT', headers: headers() }, null);

export const endLiveSession = (id) =>
  safeFetch(`${BASE_URL}/live/${id}/end`, { method: 'PUT', headers: headers() }, null);

export const getLiveSessionStatus = (id) =>
  safeFetch(`${BASE_URL}/live/status/${id}`, { headers: headers() }, null);

export const getPendingLiveSessions = () =>
  safeFetch(`${BASE_URL}/live/pending`, { headers: headers() }, () => []);

export const getMyLiveSession = () =>
  safeFetch(`${BASE_URL}/live/my-session`, { headers: headers() }, () => null);

export const sendLiveMessage = (sessionId, message) =>
  safeFetch(`${BASE_URL}/live/${sessionId}/message`, { method: 'POST', headers: headers(), body: JSON.stringify({ message }) }, null);

export const getLiveMessages = (sessionId) =>
  safeFetch(`${BASE_URL}/live/${sessionId}/messages`, { headers: headers() }, () => []);

// ─── HELPERS ──────────────────────────────────────────────
export const saveAuth = (token, user) => {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
};

export const getUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  backendAvailable = null;
};
