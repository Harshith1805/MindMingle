# MindMingle - Mental Wellness App

A full-stack mental wellness application built with React and Node.js.

## Features

- 🧘 **Mood Tracking** - Log and visualize your daily moods
- 🏃 **Wellness Exercises** - Guided breathing, meditation, and stretching exercises
- 📊 **Progress Dashboard** - Track streaks, goals, and achievements
- 👥 **Peer Support** - Connect with supportive communities
- 🌙 **Dark Mode** - Easy on the eyes theme switching

## Tech Stack

**Frontend:**
- React 18
- Redux Toolkit
- React Router DOM
- Vite

**Backend:**
- Node.js
- Express.js
- MongoDB (Atlas)
- Socket.IO
- JWT Authentication

## Prerequisites

- Node.js v18 or higher
- MongoDB Atlas account (or local MongoDB)

## Installation

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/mindmingle.git
cd mindmingle
```

### 2. Set up the Server
```bash
cd server
npm install
```

Create a `.env` file in the `server` folder:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
```

### 3. Set up the Client
```bash
cd ../client
npm install
```

## Running the Application

### Development Mode

**Terminal 1 - Start the Server:**
```bash
cd server
npm run dev
```

**Terminal 2 - Start the Client:**
```bash
cd client
npm run dev
```

Open your browser and visit: **http://localhost:5173**

### Production Build

```bash
# Build the client
cd client
npm run build

# Start the server
cd ../server
npm start
```

## Project Structure

```
mindmingle/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── features/       # Redux slices
│   │   ├── pages/          # Page components
│   │   └── App.jsx         # Main app component
│   └── package.json
│
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── config/         # Database config
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth middleware
│   │   ├── models/         # MongoDB models
│   │   └── routes/         # API routes
│   └── package.json
│
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get current user |
| POST | /api/mood | Create mood entry |
| GET | /api/mood | Get user's moods |
| GET | /api/progress | Get user progress |
| POST | /api/progress/streak | Update streak |

## Environment Variables

| Variable | Description |
|----------|-------------|
| PORT | Server port (default: 5000) |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret key for JWT tokens |
| JWT_EXPIRES_IN | Token expiration time |

## License

MIT License

## Author

Made with 💚 for mental wellness
