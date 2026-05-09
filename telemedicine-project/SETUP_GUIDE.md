# TeleMed RuralCare - Full Stack Application

Complete telemedicine platform with React frontend and Node.js/Express backend connected to MySQL.

---

## 📁 Project Structure

```
telemedicine project/
├── backend/                    ← Node.js Express API
│   ├── config/db.js           ← MySQL connection
│   ├── middleware/auth.js     ← JWT authentication
│   ├── routes/                ← API routes
│   ├── .env                   ← Database config (EDIT THIS!)
│   ├── database.sql           ← MySQL schema
│   └── server.js              ← Entry point
├── src/                       ← React frontend
│   ├── pages/                 ← All pages
│   ├── services/api.js        ← API calls
│   └── App.js
└── .env                       ← Frontend config
```

---

## 🚀 Setup Instructions

### Step 1: Install MySQL Password

1. Open **MySQL Workbench** or **Command Prompt**
2. Find your MySQL root password (you set this during MySQL installation)
3. Open this file:
   ```
   backend/.env
   ```
4. Replace `your_mysql_password_here` with your actual password:
   ```
   DB_PASSWORD=your_actual_password
   ```

### Step 2: Create Database

1. Open **MySQL Workbench**
2. Click **File → Open SQL Script**
3. Select:
   ```
   backend/database.sql
   ```
4. Click the **⚡ Execute** button (or press `Ctrl + Shift + Enter`)
5. Verify `telemedicine_db` database is created with 7 tables

### Step 3: Install Backend Dependencies

Open **Terminal 1** and run:
```bash
cd "c:\Users\SelviRavi\Desktop\telemedicine project\telemedicine project\backend"
npm install
```

### Step 4: Start Backend Server

In **Terminal 1**, run:
```bash
npm run dev
```

You should see:
```
========================================
  TeleMed Backend Server Started
  URL     : http://localhost:5000
  Database: telemedicine_db
  Frontend: http://localhost:3000
========================================

✅ MySQL Database Connected Successfully!
```

**If you see ❌ MySQL Connection Failed:**
- Go back to Step 1 and fix your password in `backend/.env`
- Restart the backend server

### Step 5: Start Frontend

Open **Terminal 2** and run:
```bash
cd "c:\Users\SelviRavi\Desktop\telemedicine project\telemedicine project"
npm start
```

Frontend opens at: **http://localhost:3000**

---

## ✅ Testing the Connection

### Test 1: Register a New User

1. Go to **http://localhost:3000/register**
2. Fill in the form:
   - Full Name: `Test User`
   - Email: `test@example.com`
   - Phone: `1234567890`
   - Password: `password123`
   - Role: `Patient`
3. Click **Register**
4. If successful → redirects to login page ✅
5. If "Cannot connect to server" → backend is not running (go to Step 4)
6. If "Email already registered" → use a different email

### Test 2: Login

1. Go to **http://localhost:3000/login**
2. Use the credentials you just registered
3. Click **Login**
4. Should redirect to Patient Dashboard ✅

### Test 3: Check Database

1. Open **MySQL Workbench**
2. Run:
   ```sql
   USE telemedicine_db;
   SELECT * FROM users;
   ```
3. You should see your registered user ✅

---

## 🔧 Troubleshooting

### Error: "Failed to fetch" or "Cannot connect to server"

**Cause:** Backend is not running

**Fix:**
1. Open Terminal 1
2. Go to `backend/` folder
3. Run `npm run dev`
4. Wait for "✅ MySQL Database Connected Successfully!"

---

### Error: "❌ MySQL Connection Failed"

**Cause:** Wrong password in `backend/.env`

**Fix:**
1. Open `backend/.env`
2. Set correct `DB_PASSWORD=your_password`
3. Restart backend: `npm run dev`

---

### Error: "Email already registered"

**Cause:** User already exists in database

**Fix:** Use a different email or delete the user:
```sql
DELETE FROM users WHERE email = 'test@example.com';
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/doctors` | List all doctors |
| GET/POST | `/api/appointments` | View/book appointments |
| GET/POST | `/api/records` | Medical records |
| GET/POST | `/api/messages` | Chat messages |
| GET/PUT | `/api/users/profile` | User profile |

---

## 🔐 Default Login Credentials

After running `database.sql`, you can login with:

**Admin:**
- Email: `admin@telemed.com`
- Password: `password`

**Doctor:**
- Email: `sarah@telemed.com`
- Password: `password`

---

## 📝 Notes

- Backend runs on **port 5000**
- Frontend runs on **port 3000**
- MySQL database: **telemedicine_db**
- JWT tokens expire in **7 days**

---

## 🆘 Need Help?

1. Make sure MySQL is running
2. Check `backend/.env` has correct password
3. Run `npm install` in both `backend/` and root folder
4. Start backend first, then frontend
5. Check browser console (F12) for errors
