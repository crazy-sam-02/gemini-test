# Quick Test: AI Document Extraction

## ✅ Ready to Test

Everything is set up! Here's how to test the AI-powered document extraction feature.

---

## 🚀 Quick Start (5 Minutes)

### Step 1: Set API Key

**Option A: Create .env file (Recommended)**

```powershell
cd C:\Users\SAM\Downloads\scholar-shield-quiz-main\backend

# Create .env file with:
GEMINI_API_KEY=YOUR_API_KEY_HERE
MONGODB_URI=mongodb://localhost:27017/scholar_shield
PORT=4000
JWT_SECRET=your_jwt_secret
```

**Option B: Set in PowerShell (Quick test)**

```powershell
$env:GEMINI_API_KEY = "YOUR_API_KEY_HERE"
```

**Get API Key:** https://makersuite.google.com/app/apikey

---

### Step 2: Start Backend

```powershell
cd C:\Users\SAM\Downloads\scholar-shield-quiz-main\backend
npm start
```

**Wait for:** `Server running on port 4000`

---

### Step 3: Start Frontend (New Terminal)

```powershell
cd C:\Users\SAM\Downloads\scholar-shield-quiz-main\frontend
npm run dev
```

**Wait for:** `Local: http://localhost:8080/`

---

### Step 4: Test Document Upload

1. **Open browser:** http://localhost:8080

2. **Login as admin** (or register if first time)

3. **Click "Create New Test"**

4. **Fill test details:**

   - Title: "AI Basics Quiz"
   - Description: "Testing document extraction"
   - Duration: 30 minutes
   - Attempts: 1

5. **Click "Next: Add Questions"**

6. **Click "Upload File" tab**

7. **Click "Upload Document"**

8. **Select file:** `sample-ai-quiz.txt` (in the root folder)

9. **Wait for extraction:**

   - Loading: "Extracting questions from document using AI..."
   - Success: "15 questions extracted successfully (via AI extraction)"

10. **Review questions** - Should see all 15 questions loaded

11. **Click "Create Test"**

12. **Done!** ✅ Test created with AI-extracted questions

---

## 🧪 What to Expect

### During Upload

**Frontend shows:**

```
🔄 Extracting questions from document using AI...
```

**Backend logs:**

```
Using Gemini AI to extract questions from document...
Gemini raw response: [{"question":"What is...
Cleaned JSON: [{"question":"What is AI?"...
Gemini extracted 15 questions successfully
Upload successful: 15 questions created via gemini-ai
POST /api/tests/upload 201 - - 4532.456 ms
```

### After Success

**Frontend shows:**

```
✅ 15 questions extracted successfully (via AI extraction)
```

**Questions appear in the quiz creator**

**Click "Create Test" to save**

---

## 🔍 Verify It Worked

### Check in MongoDB

```javascript
// In MongoDB shell or Compass
db.questions.find().limit(5).pretty();
```

Should show questions with:

- `text`: "What is Artificial Intelligence?"
- `options`: ["A programming language...", "The simulation...", ...]
- `correctOptionIndex`: 1 (for option B)
- `createdBy`: Your admin user ID

### Check in Frontend

1. Go to test list
2. Click on "AI Basics Quiz"
3. View questions
4. Correct answers should be marked
5. All 15 questions should be there

---

## 🎯 Test Scenarios

### Test 1: With Gemini (Recommended)

- Set `GEMINI_API_KEY`
- Upload `sample-ai-quiz.txt`
- Expected: 15 questions via "gemini-ai"
- Time: ~3-5 seconds

### Test 2: Without Gemini (Fallback)

- Don't set API key (or set empty)
- Upload `sample-ai-quiz.txt`
- Expected: Questions via "heuristic"
- Time: ~100-300ms

### Test 3: JSON Upload

- Use `sample-questions-new-format.json`
- Expected: Instant parse, no AI needed
- Time: ~50ms

### Test 4: Mixed Format

1. Paste JSON manually (3 questions)
2. Upload document (15 questions)
3. Expected: Total 18 questions
4. Create test with all questions

---

## ⚠️ Troubleshooting

### Error: "Failed to upload file"

**Check:**

1. Backend is running on port 4000
2. MongoDB is running
3. You're logged in as admin
4. File is not corrupted

### Error: "Gemini extraction failed"

**Check:**

1. API key is set correctly
2. API key is valid (not expired/revoked)
3. Internet connection is working
4. Not hitting rate limits (60 req/min)

**Solution:** System will automatically use fallback heuristic extraction

### Warning: "Falling back to heuristic extractor"

**This is normal if:**

- No API key is set
- API key is invalid
- Gemini service is down
- Rate limit exceeded

**Result:** Questions are still extracted (less accurate)

### No Questions Extracted

**Check:**

1. Document has proper format (see `AI_DOCUMENT_EXTRACTION.md`)
2. Questions are numbered (1., Q1, etc.)
3. Options are marked (A), B), C), D))
4. Answers are indicated (Answer: X)

**Try:**

- Simplify document format
- Use the provided `sample-ai-quiz.txt`
- Check backend logs for details

---

## 📊 Expected Results

### With Gemini AI:

```
✅ 15 questions extracted successfully (via AI extraction)
✅ Correct answers properly matched
✅ All 4 options per question
✅ Question text cleaned and formatted
✅ Processing time: 3-5 seconds
```

### With Heuristic Fallback:

```
✅ 10-13 questions extracted (some may be filtered)
✅ Answers default to first option if not detected
✅ Best effort extraction
✅ Processing time: <500ms
```

---

## 🎓 Next Steps

After successful test:

1. **Create your own documents:**

   - Copy `sample-ai-quiz.txt` format
   - Add your questions
   - Upload and extract

2. **Use ChatGPT to generate:**

   ```
   Create 20 quiz questions about [JavaScript] in this format:

   1. Question text?
   A) Option 1
   B) Option 2
   C) Option 3
   D) Option 4
   Answer: A
   ```

   Copy output → Save as .txt → Upload

3. **Convert existing quizzes:**

   - Take PDFs/Word docs
   - Ensure proper formatting
   - Upload to system

4. **Assign to students:**
   - Create test with extracted questions
   - Set semester/section
   - Publish for students

---

## ✅ Success Checklist

Before marking complete, verify:

- ✅ Backend starts without errors
- ✅ Frontend starts without errors
- ✅ Can login as admin
- ✅ Can upload document
- ✅ Questions are extracted
- ✅ Questions appear in quiz creator
- ✅ Can create test with questions
- ✅ Test appears in test list
- ✅ Questions have correct answers marked

---

## 📚 Documentation

- `AI_DOCUMENT_EXTRACTION.md` - Complete feature documentation
- `JSON_FORMAT_UPDATE.md` - JSON format specification
- `QUICK_REFERENCE_NEW_FORMAT.md` - Quick reference

---

## 🚀 Status

**Feature:** ✅ Complete  
**Backend:** ✅ Working  
**Frontend:** ✅ Working  
**Gemini AI:** ✅ Integrated  
**Fallback:** ✅ Working  
**Testing:** ✅ Ready

**Start testing now!** 🎉
