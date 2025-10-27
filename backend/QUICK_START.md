# Backend Quick Start Guide

## Prerequisites

- Node.js (v16 or higher)
- MongoDB running locally or connection string
- npm or yarn

## Installation Steps

1. **Install Dependencies**

   ```bash
   cd backend
   npm install
   ```

2. **Configure Environment**

   - Copy `.env.example` to `.env`
   - Update the following variables:
     ```
     MONGODB_URI=mongodb://localhost:27017/scholar_shield
     PORT=4000
     JWT_SECRET=your_strong_secret_key_here
     GEMINI_API_KEY=your_gemini_api_key_here
     ```

3. **Start MongoDB**

   - Make sure MongoDB is running on your system
   - Default connection: `mongodb://localhost:27017`

4. **Run the Server**

   ```bash
   npm start
   ```

   Or for development with auto-reload:

   ```bash
   npm run dev
   ```

5. **Create Admin User (Optional)**
   ```bash
   npm run seed-admin
   ```

## Testing the API

### 1. Register a Student

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "student",
    "semester": "6",
    "section": "A",
    "year": 3,
    "dept": "CSE",
    "enrollmentNumber": "EN123456",
    "registerNumber": "REG123456"
  }'
```

### 2. Login

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 3. Get Current User

```bash
curl http://localhost:4000/api/auth/me \
  -H "Cookie: token=YOUR_TOKEN_HERE"
```

## Common Issues & Solutions

### Issue: "ECONNREFUSED" MongoDB Error

**Solution**: Make sure MongoDB is running

```bash
# Windows
net start MongoDB

# Linux/Mac
sudo systemctl start mongod
# or
brew services start mongodb-community
```

### Issue: "bcrypt" module error

**Solution**: Reinstall bcrypt

```bash
npm uninstall bcrypt
npm install bcrypt
```

### Issue: Port already in use

**Solution**: Change PORT in .env file or kill the process using port 4000

```bash
# Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:4000 | xargs kill -9
```

## API Documentation

See `FIXES_APPLIED.md` for complete API structure and endpoints.

## Development Tips

1. Use `npm run dev` for development - it auto-restarts on file changes
2. Check MongoDB connection in logs: "✅ Connected to MongoDB"
3. Server should show: "🚀 Server running on http://localhost:4000"
4. Use `/api/debug/check-user?email=test@example.com` to verify user creation

## Project Structure

```
backend/
├── src/
│   ├── index.js              # Main entry point
│   ├── middleware/           # Auth, validation, error handling
│   │   ├── auth.js
│   │   ├── validate.js
│   │   └── errorHandler.js
│   ├── models/              # Mongoose models
│   │   ├── user.js
│   │   ├── test.js
│   │   ├── question.js
│   │   └── attempt.js
│   ├── routes/              # API routes
│   │   ├── auth.js          # /api/auth
│   │   ├── users.js         # /api/users
│   │   ├── tests.js         # /api/tests
│   │   ├── attempts.js      # /api/attempts
│   │   └── debug.js         # /api/debug
│   └── validators/          # Joi schemas
│       └── schemas.js
├── package.json
├── .env
└── .env.example
```
