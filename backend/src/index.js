const express = require('express');
const dotenv = require('dotenv');
// Load environment variables as early as possible so routes and other modules can access them
dotenv.config();
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth');
const testRoutes = require('./routes/tests');
const usersRoutes = require('./routes/users');
const attemptsRoutes = require('./routes/attempts');
const debugRoutes = require('./routes/debug');
const errorHandler = require('./middleware/errorHandler');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/quiz-test';
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 4000;

const app = express();

// Middleware setup
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    // In development, allow any localhost origin
    if (/^http:\/\/localhost(:\d+)?$/.test(origin)) {
      return callback(null, true);
    }
    // You might want to add your production frontend origin here for production builds
    // if (origin === 'https://your-production-frontend.com') {
    //   return callback(null, true);
    // }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Health check
app.get('/', (req, res) => res.json({ status: 'Server is running 🚀' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/attempts', attemptsRoutes);
app.use('/api/debug', debugRoutes);

// Error handler (keep last)
app.use(errorHandler);

// Start function
async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('❌ Failed to start server', err);
    process.exit(1);
  }
}

start();
