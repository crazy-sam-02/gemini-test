# Frontend API & Storage Fix Guide

## Issues Fixed ✅

### 1. **Missing API Proxy Configuration**

- **Problem**: Frontend couldn't connect to backend API
- **Solution**: Added proxy configuration in `vite.config.ts` to forward `/api/*` requests to `http://localhost:4000`

### 2. **Poor Error Handling**

- **Problem**: Generic error messages like "Email already exists" for all failures
- **Solution**: Updated `AuthContext.tsx` to return specific error messages from backend

### 3. **Type Mismatch**

- **Problem**: User `year` field was string in frontend but number in backend
- **Solution**: Updated `types/index.ts` to use `number` for year field

### 4. **No Storage Cleanup**

- **Problem**: No way to clear cached data
- **Solution**: Added localStorage/sessionStorage clearing in logout function

## Changes Made

### `vite.config.ts`

```typescript
server: {
  host: "::",
  port: 8080,
  proxy: {
    '/api': {
      target: 'http://localhost:4000',
      changeOrigin: true,
      secure: false,
    }
  }
}
```

### `src/contexts/AuthContext.tsx`

- Changed return type from `Promise<boolean>` to `Promise<{ success: boolean; error?: string }>`
- Added proper error message extraction from API responses
- Added storage clearing in logout function

### `src/pages/Login.tsx` & `src/pages/Register.tsx`

- Updated to show specific error messages from backend
- Added number conversion for year field in registration

### `src/types/index.ts`

- Changed `year` from `string` to `number`
- Made `enrollmentNumber` and `registerNumber` required (not optional)

## How to Clear Browser Storage

### Method 1: Using Browser DevTools (Recommended)

1. Open DevTools (F12)
2. Go to **Application** tab (Chrome) or **Storage** tab (Firefox)
3. Click **Clear storage** or **Clear site data**
4. Check all boxes
5. Click **Clear data**
6. Refresh page (F5)

### Method 2: Using Console Script

1. Open DevTools (F12)
2. Go to **Console** tab
3. Paste the contents of `clear-storage.js`
4. Press Enter
5. Refresh page (F5)

### Method 3: Hard Refresh

- **Windows/Linux**: `Ctrl + Shift + R` or `Ctrl + F5`
- **Mac**: `Cmd + Shift + R`

### Method 4: Manual Commands in Console

```javascript
// Clear localStorage
localStorage.clear();

// Clear sessionStorage
sessionStorage.clear();

// Clear cookies for this domain
document.cookie.split(";").forEach((c) => {
  document.cookie = c
    .replace(/^ +/, "")
    .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
});

// Reload page
location.reload(true);
```

## Testing the Fix

### Step 1: Start Both Servers

**Backend:**

```powershell
cd C:\Users\SAM\Downloads\scholar-shield-quiz-main\backend
npm start
```

**Frontend:**

```powershell
cd C:\Users\SAM\Downloads\scholar-shield-quiz-main\frontend
npm run dev
```

### Step 2: Clear Browser Storage

Use any of the methods above to clear storage.

### Step 3: Test Registration

**Navigate to:** http://localhost:8080/register

**Fill in the form with:**

- Name: Your Name
- Email: youremail@example.com
- Password: password123
- Role: student
- Semester: 6
- Section: A
- Year: 3
- Department: CSE
- Enrollment Number: EN123456
- Register Number: REG123456

### Step 4: Check Error Messages

If registration fails, you should now see specific errors:

- ✅ "Email already in use" (not generic error)
- ✅ "Enrollment number already in use"
- ✅ "Register number already in use"
- ✅ "Network error. Please check if the server is running."

## API Endpoints Used by Frontend

All these are now proxied through Vite dev server:

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Tests

- `GET /api/tests` - List tests
- `GET /api/tests/:id` - Get test details
- `POST /api/tests/:testId/start` - Start test
- `POST /api/tests/:testId/submit` - Submit test
- `POST /api/tests` - Create test (admin)
- `POST /api/tests/upload` - Upload questions (admin)

### Attempts

- `GET /api/attempts/my` - Get my attempts
- `GET /api/attempts` - Get all attempts (admin)

### Users

- `GET /api/users` - List users (admin)

## Troubleshooting

### Issue: "Network error" message

**Solution:**

1. Make sure backend is running on port 4000
2. Check backend console for errors
3. Verify MongoDB is running

### Issue: Still seeing old errors

**Solution:**

1. Clear browser storage (see methods above)
2. Do a hard refresh (Ctrl + Shift + R)
3. Restart frontend dev server

### Issue: CORS errors in console

**Solution:**

- The proxy should handle this
- If you still see CORS errors, make sure you're accessing the app at `http://localhost:8080` (not `http://localhost:5173`)

### Issue: 404 errors for /api/\*

**Solution:**

1. Restart frontend dev server to apply vite.config.ts changes
2. Make sure backend is running
3. Check proxy configuration in vite.config.ts

## Production Build

For production, you'll need to configure the API URL differently:

1. Create `.env` file in frontend:

```
VITE_API_URL=https://your-backend-url.com
```

2. Update fetch calls to use:

```typescript
const API_URL = import.meta.env.VITE_API_URL || '';
fetch(`${API_URL}/api/auth/login`, ...)
```

## Quick Commands Reference

**Clear everything and restart:**

```powershell
# Stop all servers (Ctrl+C in both terminals)

# Backend
cd backend
npm start

# Frontend (in new terminal)
cd frontend
npm run dev

# Open browser console (F12) and run:
localStorage.clear(); sessionStorage.clear(); location.reload(true);
```
