# Admin and Student Separation Implementation

## Overview

Successfully implemented separate MongoDB collections for Admin and Student users with shared academic context fields (semester, section, year, department) for both user types.

## Architecture Changes

### Database Collections

#### 1. **admins** Collection (NEW)

- **Location**: `backend/src/models/admin.js`
- **Fields**:
  - `name` (String, required)
  - `email` (String, required, unique)
  - `passwordHash` (String, required)
  - `role` (String, default: 'admin')
  - `semester` (String, required)
  - `section` (String, required)
  - `year` (String, required)
  - `dept` (String, required)
  - `adminId` (String, optional, unique when provided)
  - `designation` (String, optional)
  - `timestamps` (createdAt, updatedAt)

#### 2. **users** Collection (MODIFIED - Students Only)

- **Location**: `backend/src/models/user.js`
- **Changes**: Removed admin role, student-only fields
- **Fields**:
  - `name` (String, required)
  - `email` (String, required, unique)
  - `passwordHash` (String, required)
  - `role` (String, enum: ['student'])
  - `semester` (String, required)
  - `section` (String, required)
  - `year` (String, required)
  - `dept` (String, required)
  - `enrollmentNumber` (String, required, unique)
  - `registerNumber` (String, required, unique)
  - `timestamps` (createdAt, updatedAt)

### Backend Changes

#### 1. Validation Schemas (`backend/src/validators/schemas.js`)

Split into two separate schemas:

**registerStudentSchema**:

- Validates: name, email, password, semester, section, year, dept
- **Required**: enrollmentNumber, registerNumber
- Role fixed as 'student'

**registerAdminSchema**:

- Validates: name, email, password, semester, section, year, dept
- **Optional**: adminId, designation
- Role fixed as 'admin'

#### 2. Authentication Routes (`backend/src/routes/auth.js`)

**NEW Endpoints**:

- `POST /api/auth/register/student` - Creates student in users collection
- `POST /api/auth/register/admin` - Creates admin in admins collection

**UPDATED Endpoints**:

- `POST /api/auth/login` - Checks both collections (users first, then admins)
- `GET /api/auth/me` - Uses JWT payload.collection to query correct collection

**JWT Token Structure**:

```json
{
  "id": "<user_id>",
  "role": "admin|student",
  "collection": "admins|users"
}
```

#### 3. Authentication Middleware (`backend/src/middleware/auth.js`)

- Updated `requireAuth` to check `payload.collection`
- Queries `Admin` model if collection='admins'
- Queries `User` model if collection='users'

### Frontend Changes

#### 1. Registration Form (`frontend/src/pages/Register.tsx`)

**Form Data Structure**:

```typescript
{
  name: string;
  email: string;
  password: string;
  role: "admin" | "student";
  semester: string;
  section: string;
  year: string;
  dept: string;
  // Student-specific (conditional)
  enrollmentNumber: string;
  registerNumber: string;
  // Admin-specific (conditional)
  adminId: string;
  designation: string;
}
```

**UI Layout**:

1. **Common Fields** (always visible for both roles):

   - Name, Email, Password
   - Role selector (Admin/Student)
   - Semester (1-8)
   - Section (A/B/C)
   - Year (1-4)
   - Department (CSE/ECE/EEE/MECH/CIVIL/AI&DS/CS&BS/IT)

2. **Conditional Fields** (role-specific):
   - **When role='student'**: Enrollment Number, Register Number (required)
   - **When role='admin'**: Admin ID, Designation (optional)

**API Endpoint Selection**:

```typescript
const endpoint =
  formData.role === "admin"
    ? "/api/auth/register/admin"
    : "/api/auth/register/student";
```

## API Flow

### Registration Flow

1. User selects role (admin/student)
2. Fills common fields (semester, section, year, dept)
3. Fills role-specific fields
4. Frontend sends to:
   - `/api/auth/register/student` (for students) → creates in `users` collection
   - `/api/auth/register/admin` (for admins) → creates in `admins` collection
5. Backend validates using appropriate schema
6. Creates document in correct collection
7. Returns success/error

### Login Flow

1. User enters email/password
2. Backend checks `users` collection first
3. If not found, checks `admins` collection
4. If found, generates JWT with `collection` field
5. Returns token with user data

### Authentication Flow

1. Protected routes extract JWT from cookie
2. Middleware checks `payload.collection`
3. Queries correct collection (`Admin` or `User` model)
4. Attaches user to `req.user`

## Testing Checklist

### Backend Testing

- [ ] Admin registration creates document in `admins` collection
- [ ] Student registration creates document in `users` collection
- [ ] Admin login returns JWT with `collection: 'admins'`
- [ ] Student login returns JWT with `collection: 'users'`
- [ ] `/api/auth/me` returns correct user data for both types
- [ ] Protected routes work for both admins and students

### Frontend Testing

- [ ] Role selector shows/hides correct fields
- [ ] Student form validates enrollment/register numbers
- [ ] Admin form accepts optional adminId/designation
- [ ] All semester/section/year/dept options work
- [ ] Registration error messages display properly
- [ ] Successful registration redirects to login

## Environment Setup

### Backend

```bash
cd backend
npm install
# Ensure MongoDB is running
npm start
# Server runs on http://localhost:4000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# Dev server runs on http://localhost:8080
# API requests proxied to http://localhost:4000
```

## Clear Browser Storage

To clear cached authentication data:

```powershell
# Run from frontend directory
.\clear-browser-storage.ps1
```

Or manually in browser console:

```javascript
localStorage.clear();
sessionStorage.clear();
location.reload();
```

## Key Benefits

1. ✅ Complete separation of admin and student data
2. ✅ Shared academic context (semester/year/dept/section) for both types
3. ✅ Type-safe validation for each user type
4. ✅ Clean API structure with dedicated endpoints
5. ✅ Flexible authentication supporting both collections
6. ✅ Optional fields for admin (adminId, designation)
7. ✅ Required unique identifiers for students (enrollment, register numbers)

## Notes

- Both collections store hashed passwords using bcrypt
- JWT tokens expire based on backend configuration
- Frontend uses React Query for API state management
- All routes protected by authentication middleware
- Validation errors return 400 with detailed messages
