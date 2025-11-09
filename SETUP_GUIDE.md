# Detailed Setup Guide

This guide will walk you through setting up the Quiz App from scratch.

## Table of Contents
1. [System Requirements](#system-requirements)
2. [Backend Setup](#backend-setup)
3. [Mobile App Setup](#mobile-app-setup)
4. [Admin Dashboard Setup](#admin-dashboard-setup)
5. [Database Setup](#database-setup)
6. [Common Issues](#common-issues)

## System Requirements

### Hardware
- Minimum 4GB RAM
- 10GB free disk space

### Software
- **Node.js**: v16.x or higher ([Download](https://nodejs.org/))
- **MongoDB**: v4.4 or higher ([Download](https://www.mongodb.com/try/download/community))
- **Git**: Latest version ([Download](https://git-scm.com/))
- **Code Editor**: VS Code recommended ([Download](https://code.visualstudio.com/))

### For Mobile Development
- **Expo CLI**: `npm install -g expo-cli`
- **Android Studio** (for Android development)
- **Xcode** (for iOS development, Mac only)

## Backend Setup

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

### Step 2: Configure Environment

Create `.env` file:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database - MongoDB Connection
# Local MongoDB
MONGODB_URI=mongodb://localhost:27017/quiz-app

# OR MongoDB Atlas (Cloud)
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/quiz-app

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Default Admin Account
ADMIN_EMAIL=admin@quizapp.com
ADMIN_PASSWORD=Admin@123
```

### Step 3: Start MongoDB

**Local MongoDB:**
```bash
# macOS
brew services start mongodb-community

# Windows
net start MongoDB

# Linux
sudo systemctl start mongod
```

**MongoDB Atlas (Cloud):**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`

### Step 4: Start Backend Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

You should see:
```
Server running in development mode on port 5000
MongoDB Connected: localhost
Admin user created successfully
```

### Step 5: Test API

Open browser and visit:
```
http://localhost:5000/api/health
```

You should see:
```json
{
  "success": true,
  "message": "Quiz App API is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Mobile App Setup

### Step 1: Install Dependencies

```bash
cd mobile-app
npm install
```

### Step 2: Configure Environment

Create `.env`:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# If running on local machine
API_URL=http://localhost:5000/api

# If testing on physical device on same network
# Find your computer's IP address and use:
# API_URL=http://192.168.1.XXX:5000/api

# If using ngrok or similar
# API_URL=https://your-ngrok-url.ngrok.io/api
```

### Step 3: Start Expo

```bash
npm start
```

This will:
1. Start Metro bundler
2. Show QR code in terminal
3. Open Expo DevTools in browser

### Step 4: Run on Device/Simulator

**iOS Simulator (Mac only):**
```bash
npm run ios
```

**Android Emulator:**
```bash
npm run android
```

**Physical Device:**
1. Install "Expo Go" app from App Store/Play Store
2. Scan QR code from terminal
3. App will load on your device

### Troubleshooting Mobile App

**Issue: Can't connect to backend**

Solution:
```bash
# Find your computer's IP
# macOS/Linux
ifconfig | grep "inet "

# Windows
ipconfig

# Update .env with your IP
API_URL=http://YOUR_IP:5000/api
```

**Issue: Metro bundler won't start**

Solution:
```bash
# Clear cache
expo start -c

# OR
rm -rf node_modules
npm install
npm start
```

## Admin Dashboard Setup

### Step 1: Install Dependencies

```bash
cd admin-dashboard
npm install
```

### Step 2: Configure Environment

Create `.env`:

```bash
cp .env.example .env
```

Edit `.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### Step 3: Start Dashboard

```bash
npm start
```

Browser will open at `http://localhost:3000`

### Step 4: Login

Use default admin credentials:
- Email: `admin@quizapp.com`
- Password: `Admin@123`

## Database Setup

### Initialize with Sample Data

Create a file `backend/seed.js`:

```javascript
const mongoose = require('mongoose');
require('dotenv').config();

const Category = require('./models/Category');
const Question = require('./models/Question');
const User = require('./models/User');

const connectDB = require('./config/db');

const seedData = async () => {
  await connectDB();

  // Get admin user
  const admin = await User.findOne({ role: 'admin' });

  // Create categories
  const categories = await Category.insertMany([
    {
      name: 'Mathematics',
      description: 'Basic to advanced math problems',
      icon: '🔢',
      color: '#3B82F6',
      order: 1,
      createdBy: admin._id,
    },
    {
      name: 'Science',
      description: 'Physics, Chemistry, and Biology',
      icon: '🔬',
      color: '#10B981',
      order: 2,
      createdBy: admin._id,
    },
    {
      name: 'History',
      description: 'World and national history',
      icon: '📚',
      color: '#F59E0B',
      order: 3,
      createdBy: admin._id,
    },
  ]);

  // Create sample questions
  await Question.insertMany([
    {
      category: categories[0]._id,
      question: 'What is 2 + 2?',
      options: [
        { text: '3', isCorrect: false },
        { text: '4', isCorrect: true },
        { text: '5', isCorrect: false },
        { text: '6', isCorrect: false },
      ],
      explanation: 'Basic addition: 2 + 2 = 4',
      difficulty: 'easy',
      points: 10,
      createdBy: admin._id,
    },
    {
      category: categories[1]._id,
      question: 'What is the chemical symbol for water?',
      options: [
        { text: 'H2O', isCorrect: true },
        { text: 'CO2', isCorrect: false },
        { text: 'O2', isCorrect: false },
        { text: 'N2', isCorrect: false },
      ],
      explanation: 'Water is composed of hydrogen and oxygen: H2O',
      difficulty: 'easy',
      points: 10,
      createdBy: admin._id,
    },
  ]);

  console.log('Sample data seeded successfully!');
  process.exit();
};

seedData();
```

Run the seed:

```bash
node seed.js
```

## Common Issues

### Port Already in Use

```bash
# Find process using port 5000
# macOS/Linux
lsof -ti:5000

# Kill the process
kill -9 <PID>

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### MongoDB Connection Failed

1. Check if MongoDB is running:
```bash
# macOS
brew services list

# Linux
sudo systemctl status mongod

# Windows
sc query MongoDB
```

2. Check connection string in `.env`
3. Check firewall settings

### Module Not Found

```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### CORS Errors

Make sure backend `.env` has:
```env
NODE_ENV=development
```

### Can't Login to Admin

1. Check backend logs for errors
2. Verify admin user was created
3. Check MongoDB for admin user:
```bash
mongo
use quiz-app
db.users.findOne({ role: 'admin' })
```

## Next Steps

1. ✅ Create categories via admin dashboard
2. ✅ Add questions to categories
3. ✅ Test mobile app login
4. ✅ Take a practice quiz
5. ✅ View statistics

## Getting Help

If you encounter issues:

1. Check error logs in terminal
2. Review this guide
3. Search for error messages
4. Create an issue on GitHub
5. Contact support

---

Happy Quizzing! 🎉
