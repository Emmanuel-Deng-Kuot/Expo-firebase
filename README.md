# ProTracker - Task Manager & Expense Tracker 📋💰

A modern React Native app built with Expo and Firebase for managing tasks and tracking expenses. Features beautiful UI, real-time data sync, and user authentication.

## ✨ Features

- 🔐 **User Authentication** - Email/password sign up and login
- ✅ **Task Management** - Create, complete, and delete tasks with priority levels
- 💵 **Expense Tracking** - Track your spending with categories and dates
- 📊 **Statistics** - View task completion stats and total expenses
- 🎨 **Modern UI** - Beautiful, intuitive interface with smooth animations
- ☁️ **Cloud Sync** - Real-time data sync with Firebase Firestore

## 🚀 Get Started

### Prerequisites

- Node.js installed
- Expo CLI installed (`npm install -g expo-cli`)
- A Firebase account

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Add a web app to your project
4. Copy your Firebase configuration
5. Open `config/firebase.ts` and replace the placeholder values with your config
6. Enable **Authentication** (Email/Password method)
7. Enable **Firestore Database** (start in test mode)

### 3. Start the App

```bash
npm start
# or
npx expo start
```

Then:
- Press `a` for Android emulator
- Press `i` for iOS simulator
- Scan QR code with Expo Go app for physical device

## 📱 Screens

- **Login** - Sign in to your account
- **Register** - Create a new account
- **Tasks** - Manage your tasks with priorities and due dates
- **Expenses** - Track your spending by category

## 🔥 Firebase Setup

### Firestore Collections

The app uses two main collections:

#### `tasks`
```javascript
{
  title: string,
  description: string,
  completed: boolean,
  priority: 'low' | 'medium' | 'high',
  dueDate: string,
  userId: string,
  createdAt: string
}
```

#### `expenses`
```javascript
{
  amount: number,
  category: string,
  description: string,
  date: string,
  userId: string,
  createdAt: string
}
```

### Security Rules (Optional - for production)

Add these rules in Firestore:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /tasks/{taskId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
    match /expenses/{expenseId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
  }
}
```

## 🛠️ Tech Stack

- **React Native** - Mobile framework
- **Expo** - Development platform
- **TypeScript** - Type safety
- **Firebase Auth** - User authentication
- **Firestore** - Real-time database
- **Expo Router** - File-based navigation

## 📂 Project Structure

```
app/
  ├── Auth-screen/
  │   ├── Login.tsx
  │   └── Register.tsx
  ├── services/
  │   ├── authService.ts
  │   └── noteService.ts (tasks & expenses)
  ├── _layout.tsx
  └── index.tsx (main app)
config/
  └── firebase.ts
contexts/
  └── AuthContext.tsx
types/
  └── Note.ts (Task & Expense types)
```

## 📝 License

MIT License - feel free to use this project for learning or building your own apps!
