# Quiz App - Professional Grade Multiple Choice Quiz Platform

A complete, professional-grade quiz application with mobile app and admin dashboard for competitive exam preparation.

## 🎯 Features

### For Users (Mobile App)
- **User Authentication**: Secure registration and login
- **Category-Based Quizzes**: Choose from multiple quiz categories
- **Multiple Quiz Modes**:
  - Standard Quiz Mode
  - Quick Practice Mode
  - Browse Questions Mode
- **Real-time Scoring**: Instant feedback on answers
- **Progress Tracking**: Track your performance over time
- **Statistics Dashboard**: Detailed analytics on your performance
- **Streak System**: Daily streak tracking to maintain consistency
- **Difficulty Levels**: Questions categorized by Easy, Medium, and Hard
- **Explanations**: Detailed explanations for each question

### For Administrators (Web Dashboard)
- **Category Management**: Create, edit, and organize quiz categories
- **Question Management**: Add, edit, and delete questions with multiple options
- **User Management**: View and manage user accounts
- **Analytics Dashboard**: Comprehensive insights on user engagement
- **Bulk Import**: Import multiple questions at once

## 🏗️ Architecture

```
quiz-app/
├── backend/              # Node.js + Express + MongoDB API
├── mobile-app/           # React Native + Expo
├── admin-dashboard/      # React + Material-UI
└── README.md
```

## 📋 Prerequisites

- Node.js (v16+)
- MongoDB (v4.4+)
- Expo CLI (for mobile)

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

### 2. Mobile App Setup

```bash
cd mobile-app
npm install
cp .env.example .env
npm start
```

### 3. Admin Dashboard Setup

```bash
cd admin-dashboard
npm install
cp .env.example .env
npm start
```

## 🔐 Default Admin Credentials

```
Email: admin@quizapp.com
Password: Admin@123
```

**⚠️ Change in production!**

## 📚 Documentation

- [Detailed Setup Guide](./SETUP_GUIDE.md)
- [API Documentation](./API_DOCS.md)

## 🔌 Key API Endpoints

- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/categories` - Get categories
- `GET /api/questions/random` - Get quiz questions
- `POST /api/progress/start` - Start quiz session
- `GET /api/stats` - Get user statistics

## 📱 Mobile App Features

- Cross-platform (iOS & Android)
- Offline support ready
- Clean, intuitive UI
- Real-time quiz feedback
- Comprehensive statistics

## 💻 Admin Dashboard Features

- Category management with colors/icons
- Question bank with bulk import
- User analytics and management
- Visual statistics with charts
- Question difficulty tracking

## 🚀 Deployment

**Backend**: Heroku, Railway, DigitalOcean
**Mobile**: Expo build for iOS/Android
**Dashboard**: Vercel, Netlify

## 📝 License

MIT License - see LICENSE file

## 🤝 Contributing

Contributions welcome! Please open an issue or submit a PR.

---

Built with ❤️ for competitive exam preparation
