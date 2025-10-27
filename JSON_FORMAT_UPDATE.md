# New JSON Format Support - Complete

## ✅ Changes Implemented

### Backend (`backend/src/routes/tests.js`)

1. **Added `normalizeQuestions()` function** that supports both formats:

   - **New format**: `{ "question": "...", "options": [...], "answer": "..." }`
   - **Old format**: `{ "text": "...", "options": [...], "correctOptionIndex": 0 }`

2. **Smart answer matching**:

   - If `answer` is a string, it finds the matching option (case-insensitive)
   - If `answer` is a number, treats it as 1-based index (1 = first option)
   - Automatically converts to internal `correctOptionIndex` (0-based)

3. **Updated Gemini prompt** to request the new format

4. **Updated `/api/tests/upload` route** to normalize all question formats before creating Question documents

### Frontend (`frontend/src/components/admin/CreateQuizDialog.tsx`)

1. **Updated `handleJsonPaste()`** to support both formats
2. **Updated placeholder** with new format example
3. **Updated help text** to show both supported formats

## 📋 New JSON Format

### Format Structure

```json
[
  {
    "question": "What is AI?",
    "options": [
      "Artificial Intelligence",
      "Advanced Internet",
      "Automated Input",
      "Artificial Interaction"
    ],
    "answer": "Artificial Intelligence"
  },
  {
    "question": "What is 2+2?",
    "options": ["3", "4", "5", "6"],
    "answer": "4"
  }
]
```

### Field Mapping

| New Format | Internal Format      | Description                                            |
| ---------- | -------------------- | ------------------------------------------------------ |
| `question` | `text`               | The question text                                      |
| `options`  | `options`            | Array of 4 options                                     |
| `answer`   | `correctOptionIndex` | Answer text (matched against options) or 1-based index |

### Answer Matching

The system automatically finds the correct option:

**Example 1: String answer**

```json
{
  "question": "What color is the sky?",
  "options": ["Red", "Blue", "Green", "Yellow"],
  "answer": "Blue"
}
```

→ Converts to `correctOptionIndex: 1` (Blue is at index 1)

**Example 2: Numeric answer (1-based)**

```json
{
  "question": "Pick option 2",
  "options": ["A", "B", "C", "D"],
  "answer": 2
}
```

→ Converts to `correctOptionIndex: 1` (1-based 2 = 0-based 1)

**Case-insensitive matching:**

```json
"answer": "artificial intelligence"
```

Matches `"Artificial Intelligence"` in options ✅

## 🔧 Setup Instructions

### 1. Set Gemini API Key (Optional)

Create a `.env` file in the `backend` folder:

```bash
# backend/.env
GEMINI_API_KEY=your_api_key_here
MONGODB_URI=mongodb://localhost:27017/quiz-app
PORT=4000
JWT_SECRET=your_jwt_secret_here
```

**Important Security Notes:**

- ⚠️ Never commit `.env` to git
- ⚠️ Rotate/revoke any API keys posted in chat or public places
- ✅ Add `.env` to `.gitignore`

### 2. Install Dependencies (if needed)

```powershell
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

### 3. Start Servers

**Terminal 1 - Backend:**

```powershell
cd backend
npm start
```

**Terminal 2 - Frontend:**

```powershell
cd frontend
npm run dev
```

## 📝 Usage Examples

### Example 1: Paste JSON in UI

1. Go to Admin Dashboard → Create New Test
2. Fill test details → Click "Next: Add Questions"
3. Click **"Paste JSON"** tab
4. Paste this:

```json
[
  {
    "question": "What is JavaScript?",
    "options": [
      "A programming language",
      "A coffee brand",
      "A java framework",
      "An operating system"
    ],
    "answer": "A programming language"
  },
  {
    "question": "What does HTML stand for?",
    "options": [
      "Hyper Text Markup Language",
      "High Tech Modern Language",
      "Home Tool Markup Language",
      "Hyperlinks and Text Markup Language"
    ],
    "answer": "Hyper Text Markup Language"
  }
]
```

5. Click **"Add Questions from JSON"**
6. ✅ Success! Questions added

### Example 2: Upload JSON File

Create a file `questions.json`:

```json
[
  {
    "question": "What is the capital of France?",
    "options": ["London", "Berlin", "Paris", "Madrid"],
    "answer": "Paris"
  },
  {
    "question": "What is 5 × 6?",
    "options": ["25", "30", "35", "40"],
    "answer": "30"
  },
  {
    "question": "Which planet is known as the Red Planet?",
    "options": ["Venus", "Mars", "Jupiter", "Saturn"],
    "answer": "Mars"
  }
]
```

Upload via: **Admin Dashboard → Create Test → Upload File → Select JSON File**

### Example 3: Upload Document (PDF/DOCX)

The system will:

1. Extract text from the document
2. Use Gemini AI (if configured) to extract questions in the new format
3. If Gemini is not available, use heuristic extraction
4. Convert to internal format automatically
5. Create Question documents

## 🧪 Testing

### Test New Format - Paste JSON

```json
[
  {
    "question": "Test question 1",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": "Option B"
  }
]
```

**Expected:**

- ✅ "1 questions added from JSON"
- Question saved with `correctOptionIndex: 1`

### Test Old Format - Still Works

```json
[
  {
    "text": "Test question 2",
    "options": ["A", "B", "C", "D"],
    "correctOptionIndex": 2
  }
]
```

**Expected:**

- ✅ "1 questions added from JSON"
- Question saved with `correctOptionIndex: 2`

### Test Mixed Format

```json
[
  {
    "question": "New format",
    "options": ["A", "B", "C", "D"],
    "answer": "B"
  },
  {
    "text": "Old format",
    "options": ["A", "B", "C", "D"],
    "correctOptionIndex": 1
  }
]
```

**Expected:**

- ✅ "2 questions added from JSON"
- Both formats work together ✅

## ⚠️ Error Handling

### Invalid Answer Text

```json
{
  "question": "Test",
  "options": ["A", "B", "C", "D"],
  "answer": "E"
}
```

→ Falls back to `correctOptionIndex: 0` (first option)

### Missing Answer Field

```json
{
  "question": "Test",
  "options": ["A", "B", "C", "D"]
}
```

→ Defaults to `correctOptionIndex: 0`

### Wrong Number of Options

```json
{
  "question": "Test",
  "options": ["A", "B"],
  "answer": "A"
}
```

→ Filtered out (requires exactly 4 options)

## 📊 Validation Rules

✅ **Valid:**

- Array of question objects
- Each question has `question` or `text` field
- Each question has `options` array with exactly 4 items
- Each question has `answer` (string/number) or `correctOptionIndex` (0-3)

❌ **Invalid:**

- Not an array
- Missing required fields
- Options array length ≠ 4
- correctOptionIndex out of range

## 🎯 Benefits

1. **More intuitive**: Answer as text instead of remembering indices
2. **AI-friendly**: ChatGPT/Gemini can generate this format naturally
3. **Backward compatible**: Old format still works
4. **Flexible**: Supports both string answers and numeric indices
5. **Forgiving**: Case-insensitive matching, falls back gracefully

## 🚀 Next Steps

1. ✅ Set `GEMINI_API_KEY` in backend/.env (optional, for AI extraction)
2. ✅ Start backend and frontend servers
3. ✅ Test with the provided JSON examples
4. ✅ Create tests using uploaded documents or pasted JSON

## 📖 Related Documentation

- `JSON_QUESTIONS_FORMAT.md` - Original format guide
- `JSON_PASTE_FEATURE.md` - Paste feature details
- `JSON_PASTE_QUICKSTART.md` - Quick start guide

---

**Status**: ✅ Ready to use!
**Backend**: Updated to support both formats with smart normalization
**Frontend**: Updated UI and validation for both formats
**Testing**: All error checks passed
