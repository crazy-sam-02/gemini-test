# Quick Testing Guide

## Prerequisites

1. MongoDB running on default port (27017)
2. Backend running on http://localhost:4000
3. Frontend running on http://localhost:8080

## Test 1: Admin Registration

### Steps:

1. Open http://localhost:8080/register
2. Fill in the form:
   - **Name**: John Admin
   - **Email**: admin@test.com
   - **Password**: admin123
   - **Role**: Admin
   - **Semester**: 5
   - **Section**: A
   - **Year**: 3
   - **Department**: CSE
   - **Admin ID**: ADM001 (optional)
   - **Designation**: Professor (optional)
3. Click "Create Account"

### Expected Result:

- Success message displayed
- New document created in `admins` collection
- Redirected to login page

### Verify in MongoDB:

```javascript
db.admins.find({ email: "admin@test.com" });
```

Should show:

```json
{
  "_id": "...",
  "name": "John Admin",
  "email": "admin@test.com",
  "passwordHash": "$2a$...",
  "role": "admin",
  "semester": "5",
  "section": "A",
  "year": "3",
  "dept": "CSE",
  "adminId": "ADM001",
  "designation": "Professor",
  "createdAt": "...",
  "updatedAt": "..."
}
```

## Test 2: Student Registration

### Steps:

1. Open http://localhost:8080/register
2. Fill in the form:
   - **Name**: Jane Student
   - **Email**: student@test.com
   - **Password**: student123
   - **Role**: Student
   - **Semester**: 3
   - **Section**: B
   - **Year**: 2
   - **Department**: ECE
   - **Enrollment Number**: EN12345678
   - **Register Number**: REG12345678
3. Click "Create Account"

### Expected Result:

- Success message displayed
- New document created in `users` collection
- Redirected to login page

### Verify in MongoDB:

```javascript
db.users.find({ email: "student@test.com" });
```

Should show:

```json
{
  "_id": "...",
  "name": "Jane Student",
  "email": "student@test.com",
  "passwordHash": "$2a$...",
  "role": "student",
  "semester": "3",
  "section": "B",
  "year": "2",
  "dept": "ECE",
  "enrollmentNumber": "EN12345678",
  "registerNumber": "REG12345678",
  "createdAt": "...",
  "updatedAt": "..."
}
```

## Test 3: Admin Login

### Steps:

1. Open http://localhost:8080/login
2. Enter:
   - **Email**: admin@test.com
   - **Password**: admin123
3. Click "Sign In"

### Expected Result:

- JWT token stored in httpOnly cookie
- Redirected to admin dashboard
- Dashboard shows admin-specific features

### Verify in Browser DevTools:

- Application → Cookies → Should see `token` cookie
- Network → Response should include user data with `role: "admin"`

## Test 4: Student Login

### Steps:

1. Open http://localhost:8080/login
2. Enter:
   - **Email**: student@test.com
   - **Password**: student123
3. Click "Sign In"

### Expected Result:

- JWT token stored in httpOnly cookie
- Redirected to student dashboard
- Dashboard shows student-specific features

## Test 5: Validation Errors

### Test Missing Student Fields:

1. Register with role "Student"
2. Leave enrollment number empty
3. Click submit

**Expected**: Error message "enrollmentNumber is required"

### Test Missing Admin Fields:

Admin ID and Designation are optional, so no validation error should occur.

### Test Duplicate Email:

1. Try to register with email already in either collection
2. Click submit

**Expected**: Error message "Email already exists"

## Test 6: API Endpoints (Using Postman/cURL)

### Register Admin:

```bash
curl -X POST http://localhost:4000/api/auth/register/admin \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Admin",
    "email": "testadmin@test.com",
    "password": "pass123",
    "semester": "5",
    "section": "A",
    "year": "3",
    "dept": "CSE",
    "adminId": "ADM002",
    "designation": "HOD"
  }'
```

### Register Student:

```bash
curl -X POST http://localhost:4000/api/auth/register/student \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Student",
    "email": "teststudent@test.com",
    "password": "pass123",
    "semester": "3",
    "section": "B",
    "year": "2",
    "dept": "ECE",
    "enrollmentNumber": "EN87654321",
    "registerNumber": "REG87654321"
  }'
```

### Login:

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "email": "testadmin@test.com",
    "password": "pass123"
  }'
```

### Get Current User:

```bash
curl http://localhost:4000/api/auth/me \
  -b cookies.txt
```

## Test 7: Clear Browser Storage

### Using PowerShell Script:

```powershell
cd frontend
.\clear-browser-storage.ps1
```

### Manual:

1. Open browser console (F12)
2. Run:

```javascript
localStorage.clear();
sessionStorage.clear();
location.reload();
```

## Common Issues & Solutions

### Issue: "Email already exists"

**Solution**: Email might exist in either `users` or `admins` collection. Check both:

```javascript
db.users.find({ email: "test@test.com" });
db.admins.find({ email: "test@test.com" });
```

### Issue: "Validation error"

**Solution**: Check that all required fields are filled:

- **Students**: name, email, password, semester, section, year, dept, enrollmentNumber, registerNumber
- **Admins**: name, email, password, semester, section, year, dept

### Issue: "Network error"

**Solution**:

1. Check backend is running: http://localhost:4000
2. Check MongoDB is running
3. Verify frontend proxy in `vite.config.ts`

### Issue: "401 Unauthorized"

**Solution**:

1. Clear browser storage
2. Login again
3. Check JWT token in cookies

## MongoDB Queries for Debugging

### View all admins:

```javascript
db.admins.find().pretty();
```

### View all students:

```javascript
db.users.find().pretty();
```

### Delete test data:

```javascript
db.admins.deleteMany({ email: /test/ });
db.users.deleteMany({ email: /test/ });
```

### Count documents:

```javascript
db.admins.countDocuments();
db.users.countDocuments();
```

## Success Criteria

- ✅ Admin can register with semester/section/year/dept fields
- ✅ Student can register with semester/section/year/dept fields
- ✅ Both can login successfully
- ✅ JWT authentication works for both
- ✅ Dashboard loads correctly based on role
- ✅ Two separate collections in MongoDB
- ✅ No validation errors with proper data
