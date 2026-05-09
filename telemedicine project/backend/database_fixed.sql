-- ============================================
-- TeleMed RuralCare - MySQL Database Schema
-- Run this to reset the database
-- ============================================

DROP DATABASE IF EXISTS telemedicine_db;
CREATE DATABASE telemedicine_db;
USE telemedicine_db;

-- Users table (all roles: patient, doctor, admin)
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('patient', 'doctor', 'admin') NOT NULL DEFAULT 'patient',
  photo VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Doctors table
CREATE TABLE doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  specialty VARCHAR(100) DEFAULT 'General Physician',
  experience VARCHAR(50) DEFAULT '0 years',
  rating DECIMAL(3,2) DEFAULT 4.5,
  available_slots TEXT DEFAULT NULL,
  photo VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Patients table
CREATE TABLE patients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  date_of_birth DATE DEFAULT NULL,
  blood_group VARCHAR(10) DEFAULT NULL,
  address TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Appointments table
CREATE TABLE appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_user_id INT NOT NULL,
  doctor_id INT NOT NULL,
  doctor_user_id INT NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time VARCHAR(20) NOT NULL,
  reason TEXT DEFAULT NULL,
  status ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Medical Records table
CREATE TABLE medical_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_user_id INT NOT NULL,
  doctor_user_id INT DEFAULT NULL,
  doctor_id INT DEFAULT NULL,
  diagnosis TEXT NOT NULL,
  prescription TEXT DEFAULT NULL,
  notes TEXT DEFAULT NULL,
  file_path VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Messages table
CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Notifications table
CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- Seed Data
-- ============================================

-- Admin (password: admin123)
INSERT INTO users (full_name, email, phone, password, role) VALUES
('Admin User', 'admin@telemed.com', '0000000000', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- Doctors (password: password)
INSERT INTO users (full_name, email, phone, password, role) VALUES
('Dr. Sarah Johnson', 'sarah@telemed.com', '9876543210', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'doctor'),
('Dr. Michael Chen', 'michael@telemed.com', '9876543211', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'doctor'),
('Dr. Emily Davis', 'emily@telemed.com', '9876543212', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'doctor');

INSERT INTO doctors (user_id, full_name, email, phone, specialty, experience, rating, available_slots) VALUES
(2, 'Dr. Sarah Johnson', 'sarah@telemed.com', '9876543210', 'General Physician', '15 years', 4.8, '10:00 AM,2:00 PM,4:00 PM'),
(3, 'Dr. Michael Chen', 'michael@telemed.com', '9876543211', 'Cardiologist', '12 years', 4.9, '9:00 AM,11:00 AM,3:00 PM'),
(4, 'Dr. Emily Davis', 'emily@telemed.com', '9876543212', 'Dermatologist', '10 years', 4.7, '10:30 AM,1:00 PM,5:00 PM');

-- Test Patient (password: password)
INSERT INTO users (full_name, email, phone, password, role) VALUES
('Test Patient', 'patient@telemed.com', '9999999999', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'patient');

INSERT INTO patients (user_id, full_name, email, phone) VALUES
(5, 'Test Patient', 'patient@telemed.com', '9999999999');
