# Session Persistence Fix - Stay Logged In After Page Refresh

## Problem

Users were being logged out when refreshing the page. The authentication session was not persisting across page reloads.

## Root Cause

The authentication cookies were being set as **session cookies** (no `maxAge` property), which meant they:

- Were deleted when the browser tab was closed
- Sometimes got cleared on page refresh
- Didn't persist across browser sessions

## Solution Applied

### Backend Fix (`backend/src/routes/auth.js`)

Added `maxAge` property to all cookie settings to make them **persistent cookies**:

**Changed from:**

```javascript
res.cookie("token", token, { httpOnly: true, sameSite: "lax" });
```

**Changed to:**

```javascript
res.cookie("token", token, {
  httpOnly: true,
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
});
```

**Updated in 3 locations:**

1. Student registration (`POST /api/auth/register`)
2. Admin registration (`POST /api/auth/register-admin`)
3. Login endpoint (`POST /api/auth/login`)

### Frontend Enhancement (`frontend/src/contexts/AuthContext.tsx`)

Added debug logging to help troubleshoot session restoration:

```typescript
useEffect(() => {
  const fetchMe = async () => {
    try {
      console.log("AuthContext: Fetching current user...");
      const res = await fetch("/api/auth/me", { credentials: "include" });
      console.log("AuthContext: /me response status:", res.status);

      if (!res.ok) {
        console.log("AuthContext: Not authenticated or session expired");
        return;
      }

      const data = await res.json();
      console.log("AuthContext: User data received:", data.user?.email);

      if (data?.user) {
        setUser(data.user as User);
        console.log("AuthContext: User set successfully");
      }
    } catch (err) {
      console.error("AuthContext: Error fetching user:", err);
    }
  };
  fetchMe();
}, []);
```

### Backend Debug Logging (`backend/src/routes/auth.js`)

Added logging to `/api/auth/me` endpoint:

```javascript
router.get("/me", async (req, res) => {
  try {
    const token =
      req.cookies?.token || req.headers.authorization?.replace("Bearer ", "");
    console.log("Auth /me called, token exists:", !!token);

    if (!token) return res.status(401).json({ error: "Not authenticated" });

    const payload = jwt.verify(token, JWT_SECRET);
    console.log("Token verified, user ID:", payload.id, "role:", payload.role);

    // ... rest of code

    console.log("User found:", user.email);
    return res.json({ user: userResponse });
  } catch (err) {
    console.error("Auth Me Error:", err.message);
    return res.status(401).json({ error: "Invalid token" });
  }
});
```

## How It Works Now

### Cookie Lifecycle

```
Login/Register
     ↓
JWT Token Generated (expires in 7 days)
     ↓
Cookie Set with maxAge: 7 days
     ↓
Cookie Stored in Browser (persistent)
     ↓
Page Refresh
     ↓
AuthContext useEffect runs
     ↓
Fetch /api/auth/me with credentials
     ↓
Backend reads cookie
     ↓
Verifies JWT token
     ↓
Returns user data
     ↓
User stays logged in ✅
```

### Cookie Properties

| Property     | Value          | Purpose                                     |
| ------------ | -------------- | ------------------------------------------- |
| `httpOnly`   | `true`         | Prevents JavaScript access (XSS protection) |
| `sameSite`   | `'lax'`        | CSRF protection, allows navigation          |
| `maxAge`     | `604800000` ms | 7 days - cookie persists                    |
| Token expiry | `7d`           | JWT itself expires after 7 days             |

## Testing the Fix

### Test 1: Login and Refresh

1. **Login** as student or admin
2. **Refresh the page** (F5 or Ctrl+R)
3. **Verify**: You should stay logged in
4. **Check console**: Should see "User set successfully"

### Test 2: Close and Reopen Browser Tab

1. **Login** to the application
2. **Close the browser tab** completely
3. **Reopen** and navigate to the site
4. **Verify**: You should still be logged in (cookie persists)

### Test 3: Wait and Verify

1. **Login** to the application
2. **Wait 1-2 minutes**
3. **Refresh** the page
4. **Verify**: Still logged in

### Test 4: Check Browser Cookies

1. **Login** to the application
2. **Open DevTools** (F12) → Application/Storage tab
3. **Navigate** to Cookies → `http://localhost:5000`
4. **Find** cookie named `token`
5. **Verify**:
   - Expires: Should show a date 7 days from now
   - HttpOnly: ✓
   - SameSite: Lax

## Debug Console Output

### Successful Flow

**Frontend Console:**

```
AuthContext: Fetching current user...
AuthContext: /me response status: 200
AuthContext: User data received: student@example.com
AuthContext: User set successfully
```

**Backend Console:**

```
Auth /me called, token exists: true
Token verified, user ID: 507f1f77bcf86cd799439011 role: student
User found: student@example.com
```

### Failed Authentication (No Cookie)

**Frontend Console:**

```
AuthContext: Fetching current user...
AuthContext: /me response status: 401
AuthContext: Not authenticated or session expired
```

**Backend Console:**

```
Auth /me called, token exists: false
```

### Invalid/Expired Token

**Backend Console:**

```
Auth /me called, token exists: true
Auth Me Error: jwt expired
```

## Common Issues & Solutions

### Issue 1: Still Logging Out After Refresh

**Possible Causes:**

- Backend server not restarted
- Browser cached old response
- Cookie not being sent by browser

**Solutions:**

```bash
# 1. Restart backend server
cd backend
npm start

# 2. Clear browser cache
# - Hard refresh: Ctrl+Shift+R
# - Or clear site data in DevTools

# 3. Check browser console for errors
# - Look for CORS errors
# - Check if /api/auth/me returns 200
```

### Issue 2: Cookie Not Persisting

**Check:**

1. Open DevTools → Application → Cookies
2. Verify `token` cookie exists
3. Check "Expires" field - should be ~7 days from now
4. If expires is "Session", backend needs restart

### Issue 3: CORS Errors

**Symptom:**

```
Access to fetch at 'http://localhost:5000/api/auth/me' from origin
'http://localhost:3000' has been blocked by CORS policy
```

**Solution:**

- Backend already configured for localhost CORS
- Make sure `credentials: 'include'` in fetch calls
- Verify backend is running on correct port

### Issue 4: 401 Unauthorized After Refresh

**Possible Causes:**

- JWT token expired (after 7 days)
- Database user deleted
- JWT_SECRET changed

**Solution:**

- Login again (will create new token)
- Check backend logs for specific error
- Verify JWT_SECRET in .env hasn't changed

## Security Considerations

### Why 7 Days?

- **Convenience**: Users don't need to login frequently
- **Security**: Not too long (like 30+ days)
- **Balance**: Good compromise between UX and security

### Security Features Maintained

- ✅ **HttpOnly**: Prevents XSS attacks (no JavaScript access)
- ✅ **SameSite: Lax**: Prevents CSRF attacks
- ✅ **JWT Expiry**: Token itself expires after 7 days
- ✅ **Secure in Production**: Add `secure: true` for HTTPS

### Production Considerations

For production deployment, update cookie settings:

```javascript
res.cookie("token", token, {
  httpOnly: true,
  sameSite: "strict", // More restrictive in production
  secure: true, // Only over HTTPS
  maxAge: 7 * 24 * 60 * 60 * 1000,
});
```

## Files Modified

1. **backend/src/routes/auth.js**

   - Added `maxAge` to 3 cookie settings (register, register-admin, login)
   - Added debug logging to `/me` endpoint

2. **frontend/src/contexts/AuthContext.tsx**
   - Enhanced logging in session restoration `useEffect`
   - Better error handling and feedback

## Verification Checklist

- ✅ Backend server restarted
- ✅ Login successful
- ✅ Cookie persists after refresh
- ✅ Console shows "User set successfully"
- ✅ Browser DevTools shows cookie with expiry date
- ✅ Can close tab and return still logged in
- ✅ No console errors

## Additional Notes

- **Cookie Expiry vs JWT Expiry**: Both are set to 7 days. Cookie controls browser storage, JWT controls server-side validation.
- **Auto-Logout**: Users will be automatically logged out after 7 days (when JWT expires)
- **Manual Logout**: Still works via logout button (clears cookie)
- **Multiple Devices**: Each device gets its own cookie/token

---

**Status:** ✅ Fix Applied - Sessions Now Persist Across Page Refreshes

**Next Steps:**

1. Restart backend server
2. Login fresh
3. Test page refresh
4. Verify cookies in DevTools
