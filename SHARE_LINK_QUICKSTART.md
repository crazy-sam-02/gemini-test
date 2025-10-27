# Share Link Feature - Quick Start Guide

## For Admins: How to Share a Test

### Step 1: Generate Link

1. Go to Admin Dashboard → "My Tests"
2. Find your test
3. Click the **"Share"** button
4. Wait for link to generate

### Step 2: Copy & Share

1. Click **"Copy"** button
2. Share the link with students via:
   - Email
   - WhatsApp/Telegram
   - LMS announcement
   - Any messaging platform

### Example Link Format

```
http://yourserver.com/test/share/a1b2c3d4e5f67890abcdef12
```

---

## For Students: How to Access a Shared Test

### Step 1: Receive Link

Get the share link from your instructor

### Step 2: Open Link

Click the link (opens in browser)

### Step 3: Login

If not logged in, enter your credentials

### Step 4: Take Test

Test starts automatically after login

---

## Key Features

✅ **Bypass Semester Restrictions**: Students can access tests not assigned to their semester

✅ **Login Required**: All students must authenticate before accessing

✅ **One-Time Setup**: Generate link once, share unlimited times

✅ **No Expiration**: Links remain valid permanently

✅ **Existing Rules Apply**: Time windows, attempt limits, and anti-cheat measures still enforced

---

## API Endpoints (For Developers)

### Generate Share Link

```bash
POST /api/tests/:testId/share
# Requires: Admin authentication
# Returns: { shareToken, shareLink }
```

### Access via Share Token

```bash
GET /api/tests/share/:shareToken
# Requires: Any authenticated user
# Returns: { test, testId }
```

---

## Quick Troubleshooting

| Problem                    | Solution                           |
| -------------------------- | ---------------------------------- |
| "Share" button not visible | Ensure you're logged in as admin   |
| Link generation fails      | Verify you created the test        |
| Student can't access link  | Student must login first           |
| Link says "expired"        | Generate new link from admin panel |

---

## Security Notes

- 🔒 Students need valid login credentials
- 🔒 Test time windows still enforced
- 🔒 Attempt limits still apply
- 🔒 Anti-cheat measures remain active
- 🔒 Only test creator can generate links

---

## What's New?

### Backend Changes

- Added `shareToken` field to Test model
- New route: `POST /api/tests/:testId/share`
- New route: `GET /api/tests/share/:shareToken`
- Updated access control in test routes

### Frontend Changes

- "Share" button in QuizList component
- Share link dialog with copy functionality
- New route: `/test/share/:shareToken`
- TakeTest component handles share tokens

---

## Need Help?

See full documentation: `SHARE_LINK_FEATURE.md`
