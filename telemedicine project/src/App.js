import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { getUser } from './services/api';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import BookAppointment from './pages/BookAppointment';
import Consultation from './pages/Consultation';
import AIHealthAssistant from './pages/AIHealthAssistant';
import MedicalRecords from './pages/MedicalRecords';
import Messages from './pages/Messages';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';

import MyAppointments from './pages/MyAppointments';
import PatientRequests from './pages/PatientRequests';
import DoctorVerification from './pages/DoctorVerification';
import LiveMeeting from './pages/LiveMeeting';

const PrivateRoute = ({ element, roles }) => {
  const user = getUser();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;
  return element;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/patient/dashboard" element={<PrivateRoute element={<PatientDashboard />} roles={['patient']} />} />
        <Route path="/doctor/dashboard" element={<PrivateRoute element={<DoctorDashboard />} roles={['doctor']} />} />
        <Route path="/doctor/requests" element={<PrivateRoute element={<PatientRequests />} roles={['doctor']} />} />
        <Route path="/doctor/verification" element={<PrivateRoute element={<DoctorVerification />} roles={['doctor']} />} />
        <Route path="/admin/dashboard" element={<PrivateRoute element={<AdminDashboard />} roles={['admin']} />} />
        <Route path="/patient/appointments" element={<PrivateRoute element={<MyAppointments />} roles={['patient']} />} />
        <Route path="/book-appointment" element={<PrivateRoute element={<BookAppointment />} />} />
        <Route path="/consultation" element={<PrivateRoute element={<Consultation />} />} />
        <Route path="/ai-assistant" element={<PrivateRoute element={<AIHealthAssistant />} />} />
        <Route path="/medical-records" element={<PrivateRoute element={<MedicalRecords />} />} />
        <Route path="/messages" element={<PrivateRoute element={<Messages />} />} />
        <Route path="/profile" element={<PrivateRoute element={<Profile />} />} />
        <Route path="/live-meeting" element={<PrivateRoute element={<LiveMeeting />} roles={['patient']} />} />
        <Route path="/notifications" element={<PrivateRoute element={<Notifications />} />} />
        <Route path="/settings" element={<PrivateRoute element={<Settings />} />} />
      </Routes>
    </Router>
  );
}

export default App;
