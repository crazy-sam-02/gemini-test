# Testing the New JSON Format - Step by Step

## ✅ What Was Changed

The system now supports this intuitive JSON format:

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
  }
]
```

Instead of the old format that required remembering indices:

```json
[
  {
    "text": "What is AI?",
    "options": [
      "Artificial Intelligence",
      "Advanced Internet",
      "Automated Input",
      "Artificial Interaction"
    ],
    "correctOptionIndex": 0
  }
]
```

**Both formats still work!** The system automatically converts between them.

---

## 🚀 Quick Test Guide

### Test 1: Paste JSON in UI (Recommended)

**Steps:**

1. **Start the backend:**

   ```powershell
   cd C:\Users\SAM\Downloads\scholar-shield-quiz-main\backend
   npm start
   ```

   Wait for: "Server running on port 4000"

2. **Start the frontend** (new terminal):

   ```powershell
   cd C:\Users\SAM\Downloads\scholar-shield-quiz-main\frontend
   npm run dev
   ```

   Wait for: "Local: http://localhost:8080/"

3. **Login as Admin:**

   - Open: http://localhost:8080/login
   - Use your admin credentials (or register as admin first)

4. **Create New Test:**

   - Click "Create New Test" button
   - Fill in:
     - Title: "AI Basics Quiz"
     - Description: "Testing new JSON format"
     - Duration: 30 minutes
     - Attempts: 1
   - Click "Next: Add Questions"

5. **Paste JSON:**

   - Click the **"Paste JSON"** tab
   - Copy and paste this:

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
       "question": "What is Machine Learning?",
       "options": [
         "A type of AI",
         "A hardware component",
         "A database system",
         "A network protocol"
       ],
       "answer": "A type of AI"
     }
   ]
   ```

6. **Add Questions:**

   - Click "Add Questions from JSON"
   - You should see: ✅ "2 questions added from JSON"

7. **Create Test:**

   - Click "Create Test"
   - You should see: ✅ "Test created successfully"

8. **Verify:**
   - Go to test list
   - Click on your new test
   - Questions should show with correct answers

---

### Test 2: Upload JSON File

**Steps:**

1. Use the sample file: `sample-questions-new-format.json` (in the root folder)

2. In Admin Dashboard:

   - Create New Test → Next: Add Questions
   - Click **"Upload File"** tab
   - Click "Upload JSON File"
   - Select `sample-questions-new-format.json`

3. Expected result:
   - ✅ "5 questions added from file" (or similar success message)
   - Questions are created in the database

---

### Test 3: Old Format Still Works

**Paste this old format JSON:**

```json
[
  {
    "text": "Old format question",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctOptionIndex": 1
  }
]
```

**Expected:**

- ✅ "1 questions added from JSON"
- Backward compatibility confirmed ✅

---

### Test 4: Mixed Format

**Paste both formats together:**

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
    "correctOptionIndex": 2
  }
]
```

**Expected:**

- ✅ "2 questions added from JSON"
- Both formats work together ✅

---

### Test 5: Case-Insensitive Answer Matching

**Paste this:**

```json
[
  {
    "question": "Test case sensitivity",
    "options": ["Apple", "Banana", "Cherry", "Date"],
    "answer": "banana"
  }
]
```

**Expected:**

- ✅ Question added successfully
- Answer correctly matches "Banana" (despite lowercase "banana") ✅

---

## 🧪 Advanced Testing

### Test Document Upload with Gemini (Optional)

**Prerequisites:**

- Set `GEMINI_API_KEY` in `backend/.env`

**Steps:**

1. Create a `.txt` or `.docx` file with questions:

   ```
   1. What is JavaScript?
   A) A programming language
   B) A coffee brand
   C) An operating system
   D) A database
   Answer: A

   2. What does HTML stand for?
   A) Hyper Text Markup Language
   B) High Tech Modern Language
   C) Home Tool Markup Language
   D) None of the above
   Answer: A
   ```

2. Upload via: Create Test → Upload File → Upload Document

3. Expected:
   - Gemini extracts questions in new format
   - Questions are created successfully
   - If Gemini fails, heuristic extractor takes over

---

## ✅ Success Criteria

Your implementation is working correctly if:

- ✅ New JSON format with "question" and "answer" fields works
- ✅ Old JSON format with "text" and "correctOptionIndex" still works
- ✅ Answer text is automatically matched to options (case-insensitive)
- ✅ Both formats can be mixed in the same JSON array
- ✅ File upload accepts JSON files in new format
- ✅ UI placeholder shows new format example
- ✅ No errors in browser console or backend logs

---

## 🐛 Troubleshooting

### Error: "No valid questions found"

**Cause:** JSON format is incorrect

**Solution:** Check that:

- It's an array: `[...]`
- Each question has `question` or `text`
- Each question has `options` array with exactly 4 items
- Each question has `answer` or `correctOptionIndex`

Example of correct format:

```json
[
  {
    "question": "Test?",
    "options": ["A", "B", "C", "D"],
    "answer": "B"
  }
]
```

### Error: "Invalid JSON format"

**Cause:** Syntax error in JSON

**Solution:**

- Check for missing commas between objects
- Check for missing quotes
- Validate at https://jsonlint.com

### Answer Not Matching

**Cause:** Answer text doesn't exactly match any option

**Solution:**

- Check spelling: `"answer": "Artificial Intelligence"` must match exactly with one of the options
- Matching is case-insensitive, so `"artificial intelligence"` works
- If no match is found, defaults to first option (index 0)

### Backend Not Starting

**Cause:** Environment variables or dependencies missing

**Solution:**

```powershell
# Install dependencies
cd backend
npm install

# Check .env file exists
# Should have: MONGODB_URI, PORT, JWT_SECRET, GEMINI_API_KEY (optional)

# Start MongoDB (if not running)
# Then start backend
npm start
```

---

## 📊 Expected Backend Logs

When you paste or upload questions, you should see in backend terminal:

```
POST /api/tests/upload 201 - - 150.234 ms
```

If Gemini is not configured:

```
Gemini SDK not initialized: SDK missing or GEMINI_API_KEY not set. Falling back to local extraction.
```

(This is normal and expected if you haven't set the API key)

---

## 🎯 Next Steps After Testing

Once testing is successful:

1. **Set Gemini API Key** (optional, for AI extraction):

   ```powershell
   # Edit backend/.env and add:
   GEMINI_API_KEY=your_new_api_key_here
   ```

2. **Create Real Quizzes:**

   - Use ChatGPT to generate questions in new format
   - Upload PDF/DOCX documents
   - Paste JSON questions directly

3. **Assign to Students:**
   - Set semester/section in test assignment
   - Students can take tests
   - View results in Admin Dashboard

---

## 📖 Example Prompts for ChatGPT

**Generate Questions:**

```
Create 10 multiple choice questions about [JavaScript basics] in this JSON format:

[
  {
    "question": "question text here",
    "options": ["option1", "option2", "option3", "option4"],
    "answer": "the correct option text"
  }
]

Make sure each question has exactly 4 options and the answer matches one of them exactly.
```

Then copy the JSON output and paste directly into the quiz creator!

---

**Status:** ✅ Implementation Complete - Ready for Testing

**Files Modified:**

- ✅ `backend/src/routes/tests.js` - Added normalization function
- ✅ `frontend/src/components/admin/CreateQuizDialog.tsx` - Updated UI and validation
- ✅ Documentation created: `JSON_FORMAT_UPDATE.md`
- ✅ Sample file created: `sample-questions-new-format.json`
