const express = require('express');
const router = express.Router();
const multer = require('multer');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');

// Try to load Google Generative AI SDK only if available and API key is provided.
let genAI = null;
let hasGemini = false;
try {
  const pkg = require('@google/generative-ai');
  const GoogleGenerativeAI = pkg?.GoogleGenerativeAI || pkg?.default || null;
  if (GoogleGenerativeAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    hasGemini = true;
    console.log('Gemini SDK initialized with key present');
  } else {
    console.warn('Gemini SDK not initialized: SDK missing or GEMINI_API_KEY not set. Falling back to local extraction.');
  }
} catch (e) {
  console.warn('Gemini SDK not available, falling back to local extraction.');
}

const Question = require('../models/question');
const Test = require('../models/test');
const Attempt = require('../models/attempt');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const upload = multer({ storage: multer.memoryStorage() });
// genAI is initialized above if the GEMINI_API_KEY and SDK are available

// Function to extract text from different file types
async function extractTextFromFile(file) {
  if (file.mimetype === 'application/pdf') {
    const data = await pdf(file.buffer);
    return data.text;
  } else if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    const { value } = await mammoth.extractRawText({ buffer: file.buffer });
    return value;
  } else {
    return file.buffer.toString('utf8');
  }
}

// Heuristic fallback: scan line-by-line to be robust to extra blank lines (e.g., DOCX extraction)
function extractQuestionsFromText(text) {
  const questions = [];
  if (!text || typeof text !== 'string') {
    console.log('Heuristic: No text to extract from');
    return questions;
  }

  console.log('Heuristic: Starting extraction from text length:', text.length);
  console.log('Heuristic: Full document text follows:\n', text);

  const lines = text.split(/\r?\n/).map(l => l.trim());
  const isQuestionStart = (l) => /^(\d+\.|Q\d*[:.)]?)(\s+|$)/i.test(l);
  const isOptionLine = (l) => /^(?:[A-Da-d][\)\.\-]|\u2022)\s+/.test(l);
  const cleanOption = (l) => l.replace(/^(?:[A-Da-d][\)\.\-]|\u2022)\s+/, '').trim();
  const answerMatch = (blockLines) => {
    for (const l of blockLines) {
      const m = l.match(/^answer[:\)\s-]*\s*([A-Da-d1-4])/i);
      if (m) return m[1].toUpperCase();
    }
    return null;
  };

  let i = 0;
  while (i < lines.length) {
    // seek next question
    while (i < lines.length && (!lines[i] || !isQuestionStart(lines[i]))) i++;
    if (i >= lines.length) break;

    // capture question text
    const qLine = lines[i];
    const qText = qLine.replace(/^\d+\.|^Q\d*[:.)]?\s*/i, '').trim();
    i++;

    // collect block until next question or EOF
    const block = [];
    while (i < lines.length && !(lines[i] && isQuestionStart(lines[i]))) {
      if (lines[i]) block.push(lines[i]);
      i++;
    }

    // extract options from block
    const opts = [];
    for (const l of block) {
      if (isOptionLine(l)) {
        const cleaned = cleanOption(l);
        if (cleaned) opts.push(cleaned);
      }
    }

    let correctIndex = null;
    const ans = answerMatch(block);
    if (ans) {
      if (/[A-D]/.test(ans)) correctIndex = ans.charCodeAt(0) - 'A'.charCodeAt(0);
      else if (/[1-4]/.test(ans)) correctIndex = parseInt(ans, 10) - 1;
    }

    // Accept if we have at least 2 options; pad/truncate to 4
    if (opts.length >= 2) {
      const normalized = opts.slice(0, 4);
      while (normalized.length < 4) normalized.push('Option');
      if (correctIndex === null || correctIndex < 0 || correctIndex >= normalized.length) correctIndex = 0;
      questions.push({ text: qText, options: normalized, correctOptionIndex: correctIndex });
      console.log('Heuristic: Extracted question:', qText.substring(0, 50) + '...');
    } else {
      console.log('Heuristic: Skipped (found question but options < 2):', qText.substring(0, 60));
    }
  }

  console.log('Heuristic: Total questions extracted:', questions.length);
  return questions;
}

// Normalize questions from various JSON formats to internal format
function normalizeQuestions(rawQuestions) {
  if (!Array.isArray(rawQuestions)) return [];
  
  return rawQuestions.map(q => {
    // Support letter-based schema:
    // { questionText: string, options: [{letter: 'A', text: '...'}, ...], correctAnswer: 'A' }
    if (q.questionText && Array.isArray(q.options) && q.correctAnswer) {
      const text = q.questionText;
      // Normalize options to array of strings
      const options = q.options.map((opt) => {
        if (!opt) return '';
        if (typeof opt === 'string') return opt;
        // common shapes: {letter, text} or {label, text} or {letter, option}
        return (opt.text ?? opt.option ?? '').toString();
      }).filter(Boolean);

      let correctOptionIndex = 0;
      const ans = (q.correctAnswer || '').toString().trim();
      // If answer provided as letter A-D
      if (/^[A-Da-d]$/.test(ans)) {
        correctOptionIndex = ans.toUpperCase().charCodeAt(0) - 'A'.charCodeAt(0);
      } else {
        // Try match by option text
        const idx = options.findIndex(opt => opt.toLowerCase() === ans.toLowerCase());
        if (idx >= 0) correctOptionIndex = idx;
      }

      // Clamp index
      if (isNaN(correctOptionIndex) || correctOptionIndex < 0 || correctOptionIndex >= options.length) {
        correctOptionIndex = 0;
      }

      return { text, options, correctOptionIndex };
    }

    // Support new format: { "question": "...", "options": [...], "answer": "..." }
    if (q.question && q.answer && !q.text && q.correctOptionIndex === undefined) {
      const text = q.question;
      const options = Array.isArray(q.options) ? q.options : [];
      let correctOptionIndex = 0;
      
      // Find the index of the answer in options
      if (typeof q.answer === 'string') {
        const idx = options.findIndex(opt => 
          opt && opt.toString().trim().toLowerCase() === q.answer.trim().toLowerCase()
        );
        if (idx >= 0) correctOptionIndex = idx;
      } else if (typeof q.answer === 'number') {
        // Support 1-based index (answer: 1 means first option)
        correctOptionIndex = Math.max(0, Math.min(options.length - 1, q.answer - 1));
      }
      
      return { text, options, correctOptionIndex };
    }
    
    // Support old format: { "text": "...", "options": [...], "correctOptionIndex": ... }
    if (q.text && Array.isArray(q.options) && typeof q.correctOptionIndex === 'number') {
      return { text: q.text, options: q.options, correctOptionIndex: q.correctOptionIndex };
    }
    
    // Invalid format - return null and filter later
    return null;
  }).filter(q => q !== null && q.text && q.options && q.options.length >= 4);
}

// Create a new test (admin). Accepts either question IDs or inline questions.
const validate = require('../middleware/validate');
const { createTestSchema, submitSchema } = require('../validators/schemas');

router.post('/', requireAuth, requireAdmin, validate(createTestSchema), async (req, res) => {
  try {
    const { title, description, durationMinutes, attemptsAllowed, shuffleQuestions, shuffleOptions, assignedTo, startAt, endAt, questions } = req.body;

    if (!title || !questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: 'Missing title or questions' });
    }

    // questions can be either IDs (strings) or inline objects { text, options, correctOptionIndex }
    const questionIds = [];
    for (const q of questions) {
      if (typeof q === 'string') {
        questionIds.push(q);
      } else if (q && q.text && Array.isArray(q.options) && typeof q.correctOptionIndex === 'number') {
        const created = await Question.create({ text: q.text, options: q.options, correctOptionIndex: q.correctOptionIndex, createdBy: req.user.id });
        questionIds.push(created._id);
      } else {
        return res.status(400).json({ error: 'Invalid question format' });
      }
    }

    const test = await Test.create({
      title,
      description,
      questions: questionIds,
      durationMinutes: durationMinutes || 30,
      attemptsAllowed: attemptsAllowed || 1,
      shuffleQuestions: !!shuffleQuestions,
      shuffleOptions: !!shuffleOptions,
      assignedTo: assignedTo || {},
      startAt: startAt ? new Date(startAt) : undefined,
      endAt: endAt ? new Date(endAt) : undefined,
      createdBy: req.user.id,
    });

    return res.status(201).json({ test });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

router.post('/upload', requireAuth, requireAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Track if Gemini succeeded for response metadata
    let usedGemini = false;
    let questions = [];

    if (req.file.mimetype === 'application/json') {
      const fileContent = req.file.buffer.toString('utf8');
      const rawQuestions = JSON.parse(fileContent);
      questions = normalizeQuestions(rawQuestions);
    } else {
  const text = await extractTextFromFile(req.file);
  // Log entire document text for debugging as requested
  console.log('Upload: Full document text (length ' + (text ? text.length : 0) + '):\n', text);

      if (hasGemini && genAI) {
        try {
          console.log('Using Gemini AI to extract questions from document...');
          // Request the model with JSON response mime type to get clean JSON output when possible
          const model = genAI.getGenerativeModel({
            model: 'gemini-1.5-flash-latest',
            generationConfig: { responseMimeType: 'application/json' }
          });
          
          const prompt = `You are an expert parsing system. Analyze the following quiz document text and extract ALL multiple-choice questions.

IMPORTANT INSTRUCTIONS:
1. Extract EVERY MCQ you find in the document
2. Each question must have EXACTLY 4 options
3. If a question has fewer than 4 options, add reasonable distractors
4. If a question has more than 4 options, select the best 4
5. Identify the correct answer from the document or context
6. Return ONLY valid JSON (no markdown, no explanations, no extra text)
7. Use this EXACT JSON schema:

[
  {
    "questionText": "question text here",
    "options": [
      { "letter": "A", "text": "option A text" },
      { "letter": "B", "text": "option B text" },
      { "letter": "C", "text": "option C text" },
      { "letter": "D", "text": "option D text" }
    ],
    "correctAnswer": "the correct letter (A/B/C/D)"
  }
]

DOCUMENT TEXT:
${text}

Remember: Return ONLY the JSON array, nothing else.`;

          const result = await model.generateContent(prompt);
          const response = await result.response;
          let jsonResponse = await response.text();
          
          console.log('Gemini raw response:', jsonResponse.substring(0, 200) + '...');
          
          // Clean markdown code blocks and extra formatting
          jsonResponse = jsonResponse
            .replace(/```json\s*/gi, '')
            .replace(/```\s*/g, '')
            .replace(/^\s*[\r\n]/gm, '')
            .trim();
          
          // Try to extract JSON if wrapped in other text
          const jsonMatch = jsonResponse.match(/\[\s*\{[\s\S]*\}\s*\]/);
          if (jsonMatch) {
            jsonResponse = jsonMatch[0];
          }
          
          console.log('Cleaned JSON:', jsonResponse.substring(0, 200) + '...');
          
          const rawQuestions = JSON.parse(jsonResponse);
          questions = normalizeQuestions(rawQuestions);
          usedGemini = true;
          console.log(`Gemini extracted ${questions.length} questions successfully`);
        } catch (aiErr) {
          console.error('Gemini extraction failed:', aiErr.message);
          console.log('Falling back to heuristic extractor...');
          questions = extractQuestionsFromText(text);
        }
      } else {
        // No Gemini API available - use local heuristic extraction
        questions = extractQuestionsFromText(text);
      }
    }

    // Batch insert for efficiency
    const docs = (questions || [])
      .filter(q => q && q.text && Array.isArray(q.options) && typeof q.correctOptionIndex === 'number')
      .map(q => ({
        text: q.text,
        options: q.options,
        correctOptionIndex: q.correctOptionIndex,
        createdBy: req.user.id
      }));
    const createdDocs = docs.length ? await Question.insertMany(docs, { ordered: false }) : [];
    const questionIds = createdDocs.map(d => d._id);

    // Return detailed response
    const response = {
      questionIds,
      count: questionIds.length,
      method: usedGemini ? 'gemini-ai' : 'heuristic',
      message: `${questionIds.length} question${questionIds.length !== 1 ? 's' : ''} extracted successfully`
    };

    console.log(`Upload successful: ${response.count} questions created via ${response.method}`);
    res.status(201).json(response);
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// Alternate endpoint matching the described algorithm: accepts field name 'document'
router.post('/upload-quiz', requireAuth, requireAdmin, upload.single('document'), async (req, res) => {
  // Reuse the same logic by delegating to the existing '/upload' handler style
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Track if Gemini succeeded for response metadata
    let usedGemini = false;
    let questions = [];

    // For .json payloads
    if (req.file.mimetype === 'application/json') {
      const fileContent = req.file.buffer.toString('utf8');
      const rawQuestions = JSON.parse(fileContent);
      questions = normalizeQuestions(rawQuestions);
    } else {
  const text = await extractTextFromFile(req.file);
  // Log entire document text for debugging as requested
  console.log('Upload-quiz: Full document text (length ' + (text ? text.length : 0) + '):\n', text);

      if (hasGemini && genAI) {
        try {
          console.log('Using Gemini AI to extract questions from document (upload-quiz)...');
          const model = genAI.getGenerativeModel({
            model: 'gemini-1.5-flash-latest',
            generationConfig: { responseMimeType: 'application/json' }
          });

          const prompt = `You are an expert parsing system. Analyze the following quiz document text and extract ALL multiple-choice questions.

IMPORTANT INSTRUCTIONS:
1. Extract EVERY MCQ you find in the document
2. Each question must have EXACTLY 4 options
3. If a question has fewer than 4 options, add reasonable distractors
4. If a question has more than 4 options, select the best 4
5. Identify the correct answer from the document or context
6. Return ONLY valid JSON (no markdown, no explanations, no extra text)
7. Use this EXACT JSON schema:

[
  {
    "questionText": "question text here",
    "options": [
      { "letter": "A", "text": "option A text" },
      { "letter": "B", "text": "option B text" },
      { "letter": "C", "text": "option C text" },
      { "letter": "D", "text": "option D text" }
    ],
    "correctAnswer": "the correct letter (A/B/C/D)"
  }
]

DOCUMENT TEXT:
${text}

Remember: Return ONLY the JSON array, nothing else.`;

          const result = await model.generateContent(prompt);
          const response = await result.response;
          let jsonResponse = await response.text();
          console.log('Gemini raw response (upload-quiz):', jsonResponse.substring(0, 200) + '...');
          jsonResponse = jsonResponse
            .replace(/```json\s*/gi, '')
            .replace(/```\s*/g, '')
            .replace(/^\s*[\r\n]/gm, '')
            .trim();
          const jsonMatch = jsonResponse.match(/\[\s*\{[\s\S]*\}\s*\]/);
          if (jsonMatch) jsonResponse = jsonMatch[0];
          const rawQuestions = JSON.parse(jsonResponse);
          questions = normalizeQuestions(rawQuestions);
          usedGemini = true;
          console.log(`Gemini extracted ${questions.length} questions successfully (upload-quiz)`);
        } catch (aiErr) {
          console.error('Gemini extraction failed (upload-quiz):', aiErr.message);
          console.log('Falling back to heuristic extractor (upload-quiz)...');
          questions = extractQuestionsFromText(text);
        }
      } else {
        questions = extractQuestionsFromText(text);
      }
    }

    const docs = (questions || [])
      .filter(q => q && q.text && Array.isArray(q.options) && typeof q.correctOptionIndex === 'number')
      .map(q => ({
        text: q.text,
        options: q.options,
        correctOptionIndex: q.correctOptionIndex,
        createdBy: req.user.id
      }));
    const createdDocs = docs.length ? await Question.insertMany(docs, { ordered: false }) : [];
    const questionIds = createdDocs.map(d => d._id);

    const resp = {
      questionIds,
      count: questionIds.length,
      method: usedGemini ? 'gemini-ai' : 'heuristic',
      message: `${questionIds.length} question${questionIds.length !== 1 ? 's' : ''} extracted successfully`
    };
    console.log(`Upload-quiz successful: ${resp.count} questions via ${resp.method}`);
    res.status(201).json(resp);
  } catch (err) {
    console.error('Upload-quiz error:', err);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// Generate share link for a test (admin only)
router.post('/:testId/share', requireAuth, requireAdmin, async (req, res) => {
  try {
    const testId = req.params.testId;
    
    // Validate testId
    if (!testId || testId === 'undefined' || testId === 'null') {
      return res.status(400).json({ error: 'Invalid test ID' });
    }
    
    if (!testId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid test ID format' });
    }

    const test = await Test.findById(testId);
    if (!test) {
      return res.status(404).json({ error: 'Test not found' });
    }

    // Only creator can generate share link
    if (test.createdBy.toString() !== req.user.id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const shareToken = await test.generateShareToken();
    const shareLink = `${req.protocol}://${req.get('host')}/test/share/${shareToken}`;

    console.log(`Share link generated for test ${testId}: ${shareLink}`);
    return res.json({ shareToken, shareLink });
  } catch (err) {
    console.error('Share link generation error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Get test by share token (accessible to any authenticated user)
router.get('/share/:shareToken', requireAuth, async (req, res) => {
  try {
    const { shareToken } = req.params;

    if (!shareToken) {
      return res.status(400).json({ error: 'Invalid share token' });
    }

    console.log(`Attempting to access test via share token: ${shareToken}`);
    const test = await Test.findOne({ shareToken }).populate('questions');
    if (!test) {
      console.log(`No test found with share token: ${shareToken}`);
      return res.status(404).json({ error: 'Test not found or link expired' });
    }

    console.log(`Test found via share token: ${test._id} - ${test.title}`);
    // Return test with testId for frontend to redirect
    return res.json({ test, testId: test._id.toString() });
  } catch (err) {
    console.error('Share token access error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// List tests - admin gets all, students get tests assigned to their semester/section
router.get('/', requireAuth, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      // Populate createdBy without field restriction so toJSON transform applies properly
      const tests = await Test.find().populate('createdBy');
      console.log('Admin fetching tests, found:', tests.length);
      return res.json({ tests });
    }

    // Students see tests with no assignment or tests assigned to their semester
    const filter = {
      $or: [
        { 'assignedTo.semester': { $exists: false } },
        { 'assignedTo.semester': null },
        { 'assignedTo.semester': '' },
        { 'assignedTo.semester': req.user.semester }
      ]
    };
    const tests = await Test.find(filter);
    return res.json({ tests });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Get test detail. Students receive sanitized questions (no correctOptionIndex)
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const testId = req.params.id;
    
    // Validate testId
    if (!testId || testId === 'undefined' || testId === 'null') {
      return res.status(400).json({ error: 'Invalid test ID' });
    }
    
    // Validate ObjectId format
    if (!testId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid test ID format' });
    }
    
    const test = await Test.findById(testId).populate('questions');
    if (!test) return res.status(404).json({ error: 'Test not found' });

    if (req.user.role !== 'admin') {
      // Ensure assigned - allow if:
      // 1. No assignment (public test)
      // 2. Assigned to user's semester
      // 3. Test has a share token (accessible via share link)
      if (test.assignedTo && 
          test.assignedTo.semester && 
          test.assignedTo.semester !== req.user.semester &&
          !test.shareToken) {
        return res.status(403).json({ error: 'Not assigned to you' });
      }

      // sanitize questions
      const safeQuestions = (test.questions || []).map(q => ({ id: q._id, text: q.text, options: q.options }));
      const safeTest = { ...test, questions: safeQuestions };
      return res.json({ test: safeTest });
    }

    return res.json({ test });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Start attempt - creates Attempt document and returns questions (sanitized) and attemptId
router.post('/:testId/start', requireAuth, async (req, res) => {
  try {
    const testId = req.params.testId;
    
    // Validate testId
    if (!testId || testId === 'undefined' || testId === 'null') {
      return res.status(400).json({ error: 'Invalid test ID' });
    }
    
    // Validate ObjectId format
    if (!testId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid test ID format' });
    }
    
    const test = await Test.findById(testId).populate('questions').exec();
    if (!test) return res.status(404).json({ error: 'Test not found' });

    // Check assignment - allow if:
    // 1. User is admin
    // 2. No assignment (public test)
    // 3. Assigned to user's semester
    // 4. Test has a share token (accessible via share link)
    if (req.user.role !== 'admin' && 
        test.assignedTo && 
        test.assignedTo.semester && 
        test.assignedTo.semester !== req.user.semester &&
        !test.shareToken) {
      return res.status(403).json({ error: 'Not assigned to you' });
    }

    // Check time window
    const now = new Date();
    if (test.startAt && now < test.startAt) return res.status(400).json({ error: 'Test not started yet' });
    if (test.endAt && now > test.endAt) return res.status(400).json({ error: 'Test has ended' });

    // Check attempts allowed
    const priorAttempts = await Attempt.countDocuments({ testId: test._id, studentId: req.user.id });
    if (priorAttempts >= (test.attemptsAllowed || 1)) {
      return res.status(400).json({ error: 'No attempts left' });
    }

    // Create attempt
    const attempt = await Attempt.create({ testId: test._id, studentId: req.user.id, answers: [], startedAt: new Date(), suspiciousEvents: [] });

    // sanitize questions
    const safeQuestions = (test.questions || []).map(q => ({ id: q._id, text: q.text, options: q.options }));

    return res.json({ attemptId: attempt._id, questions: safeQuestions, durationSeconds: (test.durationMinutes || 30) * 60, startedAt: attempt.startedAt });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Submit attempt - server scores and stores attempt
router.post('/:testId/submit', requireAuth, validate(submitSchema), async (req, res) => {
  try {
    const testId = req.params.testId;
    const { attemptId, answers, suspiciousEvents } = req.validatedBody;
    
    // Validate testId
    if (!testId || testId === 'undefined' || testId === 'null') {
      return res.status(400).json({ error: 'Invalid test ID' });
    }
    
    // Validate ObjectId format
    if (!testId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid test ID format' });
    }

    const attempt = await Attempt.findById(attemptId);
    if (!attempt) return res.status(404).json({ error: 'Attempt not found' });
    if (attempt.studentId.toString() !== req.user.id.toString()) return res.status(403).json({ error: 'Not your attempt' });
    if (attempt.finishedAt) return res.status(400).json({ error: 'Attempt already submitted' });

    const test = await Test.findById(req.params.testId).populate('questions').exec();
    if (!test) return res.status(404).json({ error: 'Test not found' });

    // Score
    let correct = 0;
    for (const ans of answers) {
      const q = test.questions.find(qt => qt._id.toString() === ans.questionId);
      if (q && typeof ans.selectedOption === 'number' && ans.selectedOption === q.correctOptionIndex) {
        correct += 1;
      }
    }

    const score = Math.round((correct / (test.questions.length || 1)) * 100);

    attempt.answers = answers.map(a => ({ questionId: a.questionId, selectedOption: a.selectedOption, timeTakenSec: a.timeTakenSec || 0 }));
    attempt.suspiciousEvents = Array.isArray(suspiciousEvents) ? suspiciousEvents.map(e => ({ type: e.type, timestamp: e.timestamp ? new Date(e.timestamp) : new Date(), metadata: e.metadata || {} })) : [];
    attempt.score = score;
    attempt.finishedAt = new Date();
    await attempt.save();

    return res.json({ attemptId: attempt._id, score, finishedAt: attempt.finishedAt });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/tests/:testId/attempts - admin: list attempts for a specific test with student info and stats
router.get('/:testId/attempts', requireAuth, requireAdmin, async (req, res) => {
  try {
    const testId = req.params.testId;

    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(500, parseInt(req.query.limit) || 100);
    const skip = (page - 1) * limit;

    const filter = { testId };
    const [total, attempts] = await Promise.all([
      Attempt.countDocuments(filter),
      Attempt.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    ]);

    // populate student info
    const userIds = Array.from(new Set(attempts.map(a => a.studentId?.toString()).filter(Boolean)));
    const User = require('../models/user');
    const users = await User.find({ _id: { $in: userIds } }).select('name email semester section enrollmentNumber registerNumber');
    const userMap = new Map(users.map(u => [u.id, u]));

    const attemptsPopulated = attempts.map(a => {
      const attemptObj = a.toJSON();
      attemptObj.student = userMap.get(a.studentId?.toString()) || null;
      return attemptObj;
    });

    // stats
    const avgScore = attempts.length ? attempts.reduce((s, a) => s + (a.score || 0), 0) / attempts.length : 0;
    const passCount = attempts.filter(a => (a.score || 0) >= 70).length;
    const flaggedCount = attempts.filter(a => Array.isArray(a.suspiciousEvents) && a.suspiciousEvents.length > 0).length;

    const pages = Math.max(1, Math.ceil(total / limit));
    return res.json({ attempts: attemptsPopulated, stats: { total, avgScore, passCount, flaggedCount }, page, pages });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
