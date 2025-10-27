# Share Link Feature - Complete Guide

## Overview

The Share Link feature allows admins to generate and share unique links for tests. Students can use these links to access and take tests directly, bypassing semester/section restrictions.

## Features

### For Admins

- **Generate Share Links**: Click "Share" button on any test to generate a unique shareable link
- **Copy to Clipboard**: One-click copy of the share link
- **Persistent Links**: Share links remain valid and don't expire
- **Override Restrictions**: Students can access tests via share link even if not assigned to their semester

### For Students

- **Direct Access**: Click on shared link to access test immediately after login
- **Login Redirect**: If not logged in, students are redirected to login page first
- **Seamless Experience**: After authentication, students are automatically taken to the test

## How It Works

### Backend Architecture

#### 1. Database Model Enhancement

**File**: `backend/src/models/test.js`

Added `shareToken` field to Test schema:

```javascript
shareToken: { type: String, unique: true, sparse: true }
```

Added method to generate unique tokens:

```javascript
TestSchema.methods.generateShareToken = async function () {
  if (!this.shareToken) {
    this.shareToken = crypto.randomBytes(16).toString("hex");
    await this.save();
  }
  return this.shareToken;
};
```

#### 2. API Endpoints

**File**: `backend/src/routes/tests.js`

##### Generate Share Link (Admin Only)

```
POST /api/tests/:testId/share
```

**Authentication**: Requires admin role and test ownership

**Response**:

```json
{
  "shareToken": "a1b2c3d4e5f6...",
  "shareLink": "http://localhost:5000/test/share/a1b2c3d4e5f6..."
}
```

##### Access Test via Share Token

```
GET /api/tests/share/:shareToken
```

**Authentication**: Requires any authenticated user (admin or student)

**Response**:

```json
{
  "test": {
    /* test object with questions */
  },
  "testId": "507f1f77bcf86cd799439011"
}
```

#### 3. Updated Access Control

Modified test access routes to allow access when test has a share token:

**GET /api/tests/:id** - View test details
**POST /api/tests/:testId/start** - Start test attempt

Access is granted if:

1. User is admin, OR
2. No assignment (public test), OR
3. Assigned to user's semester, OR
4. **Test has a shareToken (new)**

### Frontend Implementation

#### 1. Admin Interface - QuizList Component

**File**: `frontend/src/components/admin/QuizList.tsx`

**Features**:

- "Share" button on each test card
- Dialog to display generated link
- One-click copy to clipboard
- Loading state while generating link

**Usage Flow**:

```
1. Admin clicks "Share" button on test
2. Frontend calls POST /api/tests/:testId/share
3. Dialog opens with generated link
4. Admin clicks "Copy" to copy to clipboard
5. Admin shares link with students via email/messaging
```

#### 2. Student Access - Routing

**File**: `frontend/src/App.tsx`

Added new route for share token access:

```tsx
<Route
  path="/test/share/:shareToken"
  element={
    <ProtectedRoute>
      <TakeTest />
    </ProtectedRoute>
  }
/>
```

#### 3. TakeTest Component Enhancement

**File**: `frontend/src/pages/TakeTest.tsx`

**Changes**:

- Detects if accessed via share token or direct test ID
- Resolves share token to actual test ID via API
- Proceeds with normal test flow once ID is resolved

**Flow**:

```
1. Student receives link: /test/share/a1b2c3d4e5f6...
2. Student must log in first (ProtectedRoute)
3. Component extracts shareToken from URL
4. Calls GET /api/tests/share/:shareToken
5. Receives actual testId
6. Proceeds to start test attempt
```

## Usage Instructions

### For Admins

#### Creating and Sharing a Test Link

1. **Navigate to Admin Dashboard**

   - Log in as admin
   - Go to "My Tests" tab

2. **Generate Share Link**

   - Find the test you want to share
   - Click the "Share" button on the test card
   - Wait for the link to generate (usually < 1 second)

3. **Copy the Link**

   - Click the "Copy" button in the dialog
   - Success message will confirm: "Link copied to clipboard!"

4. **Share with Students**
   - Paste the link in:
     - Email to students
     - WhatsApp/Telegram group
     - Learning Management System (LMS)
     - Any other communication channel

#### Example Share Link

```
http://yourserver.com/test/share/a1b2c3d4e5f67890abcdef12
```

### For Students

#### Accessing a Test via Share Link

1. **Receive Link**

   - Get the share link from your instructor

2. **Click the Link**

   - Opens in browser
   - If not logged in, redirected to login page

3. **Login**

   - Enter your credentials
   - After successful login, automatically redirected to test

4. **Take the Test**
   - Test starts immediately
   - Follow normal test-taking process

## Security Considerations

### Access Control

- ✅ **Authentication Required**: All routes require login
- ✅ **Owner Verification**: Only test creator can generate share link
- ✅ **Token Uniqueness**: Each test has unique share token
- ✅ **Validation**: Share token validated before granting access

### Token Security

- **Format**: 32-character hexadecimal string (16 bytes)
- **Generation**: Using Node.js `crypto.randomBytes()` (cryptographically secure)
- **Uniqueness**: Database enforces unique constraint
- **No Expiration**: Links don't expire (feature can be added if needed)

### Potential Concerns & Mitigations

| Concern                               | Mitigation                                  |
| ------------------------------------- | ------------------------------------------- |
| Link sharing beyond intended audience | Students still need valid login credentials |
| Test availability window              | Test's startAt/endAt dates still enforced   |
| Attempt limits                        | attemptsAllowed still applies per student   |
| Anti-cheat bypassing                  | All anti-cheat measures remain active       |

## API Reference

### Generate Share Link

**Endpoint**: `POST /api/tests/:testId/share`

**Headers**:

```
Cookie: auth_token=<jwt_token>
```

**Response Codes**:

- `200 OK`: Link generated successfully
- `400 Bad Request`: Invalid test ID
- `403 Forbidden`: Not test creator
- `404 Not Found`: Test doesn't exist
- `500 Internal Server Error`: Server error

**Success Response**:

```json
{
  "shareToken": "a1b2c3d4e5f67890abcdef1234567890",
  "shareLink": "http://localhost:5000/test/share/a1b2c3d4e5f67890abcdef1234567890"
}
```

### Access Test via Share Token

**Endpoint**: `GET /api/tests/share/:shareToken`

**Headers**:

```
Cookie: auth_token=<jwt_token>
```

**Response Codes**:

- `200 OK`: Test found
- `400 Bad Request`: Invalid share token
- `404 Not Found`: Test not found or link expired
- `500 Internal Server Error`: Server error

**Success Response**:

```json
{
  "test": {
    "id": "507f1f77bcf86cd799439011",
    "title": "Math Quiz",
    "description": "Algebra basics",
    "questions": [...],
    "durationMinutes": 30,
    ...
  },
  "testId": "507f1f77bcf86cd799439011"
}
```

## Database Schema Changes

### Test Collection

**New Field**:

```javascript
{
  shareToken: {
    type: String,
    unique: true,      // Ensures no duplicate tokens
    sparse: true,      // Allows multiple null values (tests without share links)
    index: true        // Fast lookups by token (implicit from unique)
  }
}
```

**Migration**: No migration needed - existing tests will have `shareToken: null` by default

## Testing the Feature

### Test Scenario 1: Admin Generates Share Link

1. **Login as admin**
2. **Create a test** (if none exist)
3. **Click "Share" button**
4. **Verify**:
   - Dialog opens
   - Link appears in input field
   - Link format: `/test/share/[32-char-hex]`
5. **Click "Copy"**
6. **Verify**: Toast notification "Link copied to clipboard!"

### Test Scenario 2: Student Accesses via Share Link

1. **Copy share link from admin**
2. **Logout (if logged in)**
3. **Paste link in browser**
4. **Verify**: Redirected to login page
5. **Login as student**
6. **Verify**: Redirected to test page
7. **Verify**: Test starts normally

### Test Scenario 3: Cross-Semester Access

1. **Admin (Semester 5) creates test assigned to Semester 5**
2. **Admin generates share link**
3. **Student (Semester 3) receives link**
4. **Student clicks link and logs in**
5. **Verify**: Student can access test despite different semester
6. **Verify**: Without share link, same student gets "Not assigned to you" error

### Test Scenario 4: Test Restrictions Still Apply

1. **Student accesses test via share link**
2. **Verify**:
   - Time window (startAt/endAt) enforced
   - Attempt limit enforced
   - Duration timer works correctly
   - Anti-cheat measures active

## Troubleshooting

### Issue: "Failed to generate share link"

**Possible Causes**:

- Not logged in as admin
- Not the test creator
- Network error

**Solution**:

- Verify admin login
- Check browser console for errors
- Ensure test was created by current admin

### Issue: "Invalid or expired share link"

**Possible Causes**:

- Invalid share token in URL
- Test was deleted
- Database connection issue

**Solution**:

- Generate new share link
- Verify test still exists
- Check backend logs

### Issue: Link copied but doesn't work

**Possible Causes**:

- Wrong URL format
- Missing protocol (http/https)
- Student not logging in

**Solution**:

- Verify link starts with `http://` or `https://`
- Ensure student logs in first
- Try generating new link

## Future Enhancements

### Possible Features to Add

1. **Link Expiration**

   - Add `shareTokenExpiresAt` field
   - Check expiration in access route
   - UI to set expiration date

2. **Link Analytics**

   - Track link clicks
   - View which students used share link
   - Generate usage reports

3. **Revoke Links**

   - Button to revoke/regenerate link
   - Invalidate old token
   - Useful if link is shared publicly by mistake

4. **Custom Share Messages**

   - Pre-formatted email/message templates
   - Include test details and instructions
   - Quick share via email integration

5. **QR Code Generation**
   - Generate QR code from share link
   - Display in dialog
   - Easy for in-person sharing

## Files Modified

### Backend

- `backend/src/models/test.js` - Added shareToken field and method
- `backend/src/routes/tests.js` - Added share endpoints and updated access control

### Frontend

- `frontend/src/App.tsx` - Added share token route
- `frontend/src/components/admin/QuizList.tsx` - Added share button and dialog
- `frontend/src/pages/TakeTest.tsx` - Added share token resolution logic

## Conclusion

The Share Link feature provides a flexible way for admins to distribute tests beyond traditional semester/section assignments while maintaining security through authentication and existing test restrictions.

**Key Benefits**:

- ✅ Simple one-click sharing
- ✅ Bypasses semester restrictions
- ✅ Maintains all other test rules
- ✅ Secure and authenticated
- ✅ No expiration hassles
- ✅ Easy for students to use
