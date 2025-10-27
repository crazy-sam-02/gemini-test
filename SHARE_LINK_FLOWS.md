# Share Link Feature - Flow Diagrams

## Admin Flow: Generating Share Link

```
┌─────────────────┐
│  Admin Logs In  │
└────────┬────────┘
         │
         ▼
┌─────────────────────────┐
│  Navigate to Dashboard  │
│     → My Tests Tab      │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  View List of Tests     │
│  (QuizList Component)   │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Click "Share" Button   │
│     on Test Card        │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│  POST /api/tests/:testId/share  │
│  ─────────────────────────────  │
│  • Validate test ID             │
│  • Check admin ownership        │
│  • Generate shareToken          │
│  • Save to database             │
│  • Return shareLink             │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Dialog Opens           │
│  • Shows generated link │
│  • Loading state done   │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Admin Clicks "Copy"    │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Link Copied to         │
│  Clipboard              │
│  ✓ Toast Notification   │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Admin Shares Link      │
│  • Email                │
│  • WhatsApp/Telegram    │
│  • LMS                  │
│  • Any channel          │
└─────────────────────────┘
```

---

## Student Flow: Accessing via Share Link

```
┌─────────────────────────┐
│  Student Receives Link  │
│  from Instructor        │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Clicks Link            │
│  /test/share/abc123...  │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Is Student Logged In?  │
└────────┬────────────────┘
         │
    ┌────┴────┐
    │         │
   NO        YES
    │         │
    ▼         ▼
┌────────┐  ┌────────────────────┐
│ Redirect│ │  ProtectedRoute    │
│   to   │  │  allows access     │
│ Login  │  └────────┬───────────┘
└───┬────┘           │
    │                │
    ▼                │
┌─────────┐          │
│ Student │          │
│  Logs   │          │
│   In    │          │
└───┬─────┘          │
    │                │
    └────────┬───────┘
             │
             ▼
┌──────────────────────────────────┐
│  TakeTest Component Loads        │
│  ────────────────────────────    │
│  • Detects shareToken in params  │
│  • Calls resolveShareToken()     │
└────────┬─────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  GET /api/tests/share/:token     │
│  ────────────────────────────    │
│  • Find test with shareToken     │
│  • Populate questions            │
│  • Return test & testId          │
└────────┬─────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  Frontend Sets actualTestId      │
│  from API response               │
└────────┬─────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  POST /api/tests/:testId/start   │
│  ────────────────────────────    │
│  • Create Attempt                │
│  • Check access (✓ has token)    │
│  • Check time window             │
│  • Check attempt limit           │
│  • Return questions              │
└────────┬─────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  Test Starts                     │
│  • Questions displayed           │
│  • Timer running                 │
│  • Anti-cheat active             │
└────────┬─────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  Student Answers Questions       │
└────────┬─────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  POST /api/tests/:testId/submit  │
│  ────────────────────────────    │
│  • Validate attempt              │
│  • Score answers                 │
│  • Save to database              │
│  • Return results                │
└────────┬─────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  Results Page                    │
│  • Score displayed               │
│  • Redirect to dashboard         │
└──────────────────────────────────┘
```

---

## Access Control Decision Tree

```
                ┌──────────────────────┐
                │  Student Requests    │
                │  Access to Test      │
                └──────────┬───────────┘
                           │
                           ▼
                ┌──────────────────────┐
                │  Is User Admin?      │
                └──────────┬───────────┘
                           │
                    ┌──────┴──────┐
                   YES            NO
                    │              │
                    ▼              ▼
            ┌────────────┐  ┌─────────────────┐
            │  ✓ ALLOW   │  │  Check Test     │
            │   ACCESS   │  │  Assignment     │
            └────────────┘  └─────┬───────────┘
                                  │
                                  ▼
                        ┌──────────────────────┐
                        │  Test Assigned To    │
                        │  Specific Semester?  │
                        └──────────┬───────────┘
                                   │
                            ┌──────┴──────┐
                           YES            NO
                            │              │
                            ▼              ▼
                  ┌──────────────┐  ┌────────────┐
                  │  Does User   │  │  ✓ ALLOW   │
                  │  Match       │  │   ACCESS   │
                  │  Semester?   │  │ (Public)   │
                  └──────┬───────┘  └────────────┘
                         │
                    ┌────┴────┐
                   YES       NO
                    │         │
                    ▼         ▼
            ┌────────────┐  ┌─────────────────┐
            │  ✓ ALLOW   │  │  Does Test Have │
            │   ACCESS   │  │   ShareToken?   │
            └────────────┘  └─────┬───────────┘
                                  │
                            ┌─────┴─────┐
                           YES          NO
                            │            │
                            ▼            ▼
                    ┌────────────┐  ┌────────────┐
                    │  ✓ ALLOW   │  │  ✗ DENY    │
                    │   ACCESS   │  │   ACCESS   │
                    │ (Via Share)│  │  (Not      │
                    └────────────┘  │  Assigned) │
                                    └────────────┘
```

---

## Database Interaction Flow

```
┌─────────────────────────────────────────┐
│  Admin Clicks "Share"                   │
└────────┬────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│  Backend: POST /api/tests/:testId/share │
└────────┬────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│  test.generateShareToken()              │
│  ─────────────────────────────────────  │
│  1. Check if shareToken already exists  │
│  2. If not, generate new token:         │
│     crypto.randomBytes(16).toString()   │
│  3. Save test with shareToken           │
└────────┬────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│  MongoDB Update                         │
│  ─────────────────────────────────────  │
│  {                                      │
│    _id: ObjectId("..."),                │
│    title: "Math Quiz",                  │
│    shareToken: "a1b2c3d4...",  ← NEW!   │
│    ...                                  │
│  }                                      │
└────────┬────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│  Return shareToken & shareLink          │
└────────┬────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│  Frontend Displays Link                 │
└─────────────────────────────────────────┘


┌─────────────────────────────────────────┐
│  Student Clicks Share Link              │
└────────┬────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│  Frontend: GET /api/tests/share/:token  │
└────────┬────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│  MongoDB Query                          │
│  ─────────────────────────────────────  │
│  Test.findOne({ shareToken: "..." })    │
│       .populate('questions')            │
└────────┬────────────────────────────────┘
         │
    ┌────┴────┐
    │         │
  FOUND    NOT FOUND
    │         │
    ▼         ▼
┌────────┐  ┌────────────┐
│ Return │  │  Return    │
│  Test  │  │  404 Error │
│   &    │  └────────────┘
│ TestId │
└───┬────┘
    │
    ▼
┌─────────────────────────────────────────┐
│  Frontend Starts Test with TestId       │
└─────────────────────────────────────────┘
```

---

## Component Interaction Diagram

```
Frontend Components
─────────────────────────────────────────────

┌─────────────────────────────────────────┐
│  AdminDashboard                         │
│  ─────────────────────────────────────  │
│  • Loads tests list                     │
│  • Renders QuizList component           │
└────────┬────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│  QuizList                               │
│  ─────────────────────────────────────  │
│  • Displays test cards                  │
│  • "Share" button on each card          │
│  • Manages share dialog state           │
│  ──────────────────────────             │
│  handleShare(test) {                    │
│    • Opens dialog                       │
│    • Calls API to generate link         │
│    • Updates shareLink state            │
│  }                                      │
│  ──────────────────────────             │
│  copyToClipboard() {                    │
│    • navigator.clipboard.writeText()    │
│    • Shows success toast                │
│  }                                      │
└─────────────────────────────────────────┘


┌─────────────────────────────────────────┐
│  App (Router)                           │
│  ─────────────────────────────────────  │
│  Route: /test/share/:shareToken         │
│         ↓                               │
│    <TakeTest />                         │
└────────┬────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│  TakeTest                               │
│  ─────────────────────────────────────  │
│  • Detects shareToken param             │
│  • Calls resolveShareToken()            │
│  • Gets actualTestId                    │
│  • Proceeds with normal test flow       │
│  ──────────────────────────             │
│  resolveShareToken() {                  │
│    • fetch(/api/tests/share/:token)     │
│    • setActualTestId(data.testId)       │
│  }                                      │
│  ──────────────────────────             │
│  startAttempt() {                       │
│    • fetch(/api/tests/:id/start)        │
│    • Receives questions                 │
│    • Starts timer                       │
│  }                                      │
└─────────────────────────────────────────┘
```

---

## API Request/Response Examples

### Generate Share Link

**Request:**

```http
POST /api/tests/507f1f77bcf86cd799439011/share HTTP/1.1
Host: localhost:5000
Cookie: auth_token=eyJhbGciOiJIUzI1NiIs...
```

**Response:**

```json
{
  "shareToken": "a1b2c3d4e5f67890abcdef1234567890",
  "shareLink": "http://localhost:5000/test/share/a1b2c3d4e5f67890abcdef1234567890"
}
```

---

### Access via Share Token

**Request:**

```http
GET /api/tests/share/a1b2c3d4e5f67890abcdef1234567890 HTTP/1.1
Host: localhost:5000
Cookie: auth_token=eyJhbGciOiJIUzI1NiIs...
```

**Response:**

```json
{
  "test": {
    "id": "507f1f77bcf86cd799439011",
    "title": "Math Quiz - Semester 5",
    "description": "Algebra and Calculus",
    "durationMinutes": 30,
    "questions": [...],
    "assignedTo": { "semester": "5" },
    "shareToken": "a1b2c3d4e5f67890abcdef1234567890"
  },
  "testId": "507f1f77bcf86cd799439011"
}
```

---

## Token Security

```
Token Generation Process
────────────────────────────────────

┌─────────────────────────────────┐
│  crypto.randomBytes(16)         │
│  ─────────────────────────────  │
│  Generates 16 random bytes      │
│  (128 bits of entropy)          │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│  .toString('hex')               │
│  ─────────────────────────────  │
│  Converts to hexadecimal string │
│  Result: 32 characters          │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│  Example Token:                 │
│  "a1b2c3d4e5f67890abcdef..."    │
│                                 │
│  Properties:                    │
│  • Cryptographically secure     │
│  • 128-bit randomness           │
│  • Unique (enforced by DB)      │
│  • URL-safe characters          │
└─────────────────────────────────┘
```

---

## Error Handling Flow

```
┌─────────────────────────────────┐
│  User Action (Share/Access)     │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│  API Request                    │
└────────┬────────────────────────┘
         │
    ┌────┴────────────────┐
    │                     │
  SUCCESS              ERROR
    │                     │
    ▼                     ▼
┌─────────┐      ┌────────────────┐
│ Process │      │ Error Response │
│  Data   │      │   (JSON)       │
└───┬─────┘      └───┬────────────┘
    │                │
    │                ▼
    │        ┌─────────────────────┐
    │        │  Frontend Catches   │
    │        │  • Shows toast error│
    │        │  • Logs to console  │
    │        │  • Redirects if needed
    │        └─────────────────────┘
    │
    ▼
┌─────────────────────────────────┐
│  Success Handling               │
│  • Update UI state              │
│  • Show success message         │
│  • Enable next action           │
└─────────────────────────────────┘
```

---

## Complete User Journey

```
┌─────────────┐
│   ADMIN     │
└──────┬──────┘
       │
       │ 1. Creates test
       ▼
┌──────────────┐
│  Test Exists │
└──────┬───────┘
       │
       │ 2. Clicks "Share"
       ▼
┌──────────────────┐
│  Share Link      │
│  Generated       │
└──────┬───────────┘
       │
       │ 3. Copies & shares
       ▼
┌──────────────────┐    4. Sends link     ┌─────────────┐
│  Communication   │  ──────────────────> │   STUDENT   │
│  Channel         │                      └──────┬──────┘
│  (Email/Chat)    │                             │
└──────────────────┘                             │
                                                 │ 5. Clicks link
                                                 ▼
                                         ┌───────────────┐
                                         │  Login (if    │
                                         │  needed)      │
                                         └───────┬───────┘
                                                 │
                                                 │ 6. Authenticated
                                                 ▼
                                         ┌───────────────┐
                                         │  Test Starts  │
                                         │  Automatically│
                                         └───────┬───────┘
                                                 │
                                                 │ 7. Takes test
                                                 ▼
                                         ┌───────────────┐
                                         │  Submits      │
                                         │  Answers      │
                                         └───────┬───────┘
                                                 │
                                                 │ 8. Sees results
                                                 ▼
                                         ┌───────────────┐
                                         │  Results Page │
                                         └───────────────┘
```

---

This completes the share link feature implementation with comprehensive flow documentation!
