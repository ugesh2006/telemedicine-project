# TeleMed RuralCare - AI-Powered Telemedicine Platform

A modern, professional, production-ready frontend for connecting patients in rural areas with doctors remotely using AI assistance.

## Features

- **Modern UI Design** - Clean medical theme with professional hospital-level design
- **Fully Responsive** - Works seamlessly on Mobile, Tablet, and Desktop
- **Complete Pages** - Landing, Login, Register, Dashboards, Appointments, Consultation, AI Assistant, and more
- **Role-Based Dashboards** - Separate dashboards for Patients, Doctors, and Admins
- **Video Consultation** - Built-in video call interface with controls
- **AI Health Assistant** - ChatGPT-like interface for health queries
- **Medical Records** - Digital record management system
- **Real-time Messaging** - Chat interface for doctor-patient communication
- **Animations & Effects** - Smooth transitions, hover effects, and loading states

## Tech Stack

- React.js 18
- React Router DOM 6
- Hero Icons
- Custom CSS with CSS Variables
- Responsive Design

## Color Theme

- Primary: #2E86C1
- Secondary: #58D68D
- Background: #F4F6F7
- Text: #1B2631
- Accent: #AED6F1

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
src/
├── components/
│   ├── Navbar.js
│   ├── Sidebar.js
│   └── Footer.js
├── pages/
│   ├── LandingPage.js
│   ├── LoginPage.js
│   ├── RegisterPage.js
│   ├── PatientDashboard.js
│   ├── DoctorDashboard.js
│   ├── AdminDashboard.js
│   ├── BookAppointment.js
│   ├── Consultation.js
│   ├── AIHealthAssistant.js
│   ├── MedicalRecords.js
│   ├── Messages.js
│   ├── Profile.js
│   ├── Notifications.js
│   └── Settings.js
├── App.js
├── index.js
└── index.css
```

## Available Routes

- `/` - Landing Page
- `/login` - Login Page
- `/register` - Register Page
- `/patient/dashboard` - Patient Dashboard
- `/doctor/dashboard` - Doctor Dashboard
- `/admin/dashboard` - Admin Dashboard
- `/book-appointment` - Book Appointment
- `/consultation` - Video Consultation
- `/ai-assistant` - AI Health Assistant
- `/medical-records` - Medical Records
- `/messages` - Messages
- `/profile` - User Profile
- `/notifications` - Notifications
- `/settings` - Settings

## Build for Production

```bash
npm run build
```

## Features by Page

### Landing Page
- Hero section with CTA buttons
- Features showcase
- How it works section
- About section
- Contact information
- Responsive navigation

### Dashboards
- **Patient**: Appointments, health summary, notifications
- **Doctor**: Schedule, patient requests, statistics
- **Admin**: User management, reports, system overview

### Book Appointment
- Doctor listings with photos, specialties, ratings
- Available time slots
- Search and filter functionality
- Booking confirmation modal

### Video Consultation
- Main video display
- Self-video preview
- Mute, video on/off, end call controls
- Integrated chat

### AI Health Assistant
- ChatGPT-like interface
- Chat history sidebar
- Quick suggestion chips
- Real-time responses

### Medical Records
- Record cards with details
- View and download options
- Empty state handling

### Messages
- Chat list with unread indicators
- Real-time messaging interface
- Search functionality

### Profile
- Editable user information
- Profile photo upload
- Account statistics
- Security settings

## Responsive Design

The application is fully responsive with breakpoints for:
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT License

## Author

TeleMed RuralCare Team
"# telemedicine-project" 
