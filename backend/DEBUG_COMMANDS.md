# Debug Commands for Email/User Issues

## Problem: "Email already exists" but no email exists

This usually happens when:

1. There's leftover test data in the database
2. The enrollment number or register number already exists
3. Database wasn't cleared between tests

## Solution Steps

### Step 1: Check What's in the Database

**See all users:**

```bash
curl http://localhost:4000/api/debug/all-users
```

**Check specific email:**

```bash
curl "http://localhost:4000/api/debug/check-user?email=test@example.com"
```

### Step 2: Clear the Database

**⚠️ WARNING: This deletes ALL users!**

```bash
curl -X DELETE http://localhost:4000/api/debug/clear-users
```

**Delete specific user by email:**

```bash
curl -X DELETE "http://localhost:4000/api/debug/delete-user?email=test@example.com"
```

**Delete by enrollment number:**

```bash
curl -X DELETE "http://localhost:4000/api/debug/delete-user?enrollmentNumber=EN123456"
```

**Delete by register number:**

```bash
curl -X DELETE "http://localhost:4000/api/debug/delete-user?registerNumber=REG123456"
```

### Step 3: Try Registration Again

Now the specific error message will tell you exactly what's conflicting:

- "Email already in use" - The email exists
- "Enrollment number already in use" - The enrollment number exists
- "Register number already in use" - The register number exists

## Using MongoDB Directly

If you have MongoDB installed, you can also check directly:

```bash
# Connect to MongoDB
mongosh

# Switch to your database
use scholar_shield

# See all users
db.users.find().pretty()

# Count users
db.users.count()

# Delete all users
db.users.deleteMany({})

# Delete specific user
db.users.deleteOne({ email: "test@example.com" })

# Exit
exit
```

## PowerShell Commands

### Check all users (formatted):

```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/debug/all-users" -Method GET | ConvertTo-Json -Depth 10
```

### Clear all users:

```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/debug/clear-users" -Method DELETE | ConvertTo-Json
```

### Delete specific user:

```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/debug/delete-user?email=test@example.com" -Method DELETE | ConvertTo-Json
```

### Register new user:

```powershell
$body = @{
    name = "Test User"
    email = "test@example.com"
    password = "password123"
    role = "student"
    semester = "6"
    section = "A"
    year = 3
    dept = "CSE"
    enrollmentNumber = "EN123456"
    registerNumber = "REG123456"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4000/api/auth/register" -Method POST -Body $body -ContentType "application/json" | ConvertTo-Json
```

## Common Issues

### Issue: Can't register with same enrollment number

**Solution**: Either delete the existing user or use a different enrollment number

### Issue: Can't register with same register number

**Solution**: Either delete the existing user or use a different register number

### Issue: Database has old test data

**Solution**: Use `clear-users` endpoint or MongoDB directly to clean up

## Production Warning

🚨 **IMPORTANT**: Make sure to disable or remove the debug routes before deploying to production!

The debug routes in `src/routes/debug.js` should only be used in development.
