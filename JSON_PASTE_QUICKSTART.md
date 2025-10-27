# Quick Start: Using JSON Paste Feature

## Step-by-Step Guide

### 1. Open Create Test Dialog

- Go to Admin Dashboard
- Click **"Create New Test"** button

### 2. Fill Test Details

- **Title**: "Sample Quiz"
- **Description**: "Testing JSON paste feature"
- **Duration**: 30 minutes
- **Attempts**: 1
- Click **"Next: Add Questions"**

### 3. Select "Paste JSON" Tab

- You'll see 3 tabs: "Manual Entry", "Paste JSON", "Upload File"
- Click **"Paste JSON"**

### 4. Paste Your Questions

Copy and paste this example:

```json
[
  {
    "text": "What is the result of 10 + 5?",
    "options": ["10", "15", "20", "25"],
    "correctOptionIndex": 1
  },
  {
    "text": "Which programming language is known for web development?",
    "options": ["Python", "JavaScript", "C++", "Java"],
    "correctOptionIndex": 1
  },
  {
    "text": "What does HTML stand for?",
    "options": [
      "Hyper Text Markup Language",
      "High Tech Modern Language",
      "Home Tool Markup Language",
      "None of the above"
    ],
    "correctOptionIndex": 0
  }
]
```

### 5. Click "Add Questions from JSON"

- If successful: "3 questions added from JSON" ✅
- If error: Check the error message and fix your JSON

### 6. Create Test

- Click **"Create Test"** button
- Your quiz is ready!

## Quick Examples

### Example 1: Single Question

```json
[
  {
    "text": "Is the Earth round?",
    "options": ["Yes", "No", "Maybe", "I don't know"],
    "correctOptionIndex": 0
  }
]
```

### Example 2: Math Quiz (5 Questions)

```json
[
  {
    "text": "What is 2 + 2?",
    "options": ["3", "4", "5", "6"],
    "correctOptionIndex": 1
  },
  {
    "text": "What is 10 × 5?",
    "options": ["40", "45", "50", "55"],
    "correctOptionIndex": 2
  },
  {
    "text": "What is 100 ÷ 4?",
    "options": ["20", "25", "30", "35"],
    "correctOptionIndex": 1
  },
  {
    "text": "What is 15 - 7?",
    "options": ["6", "7", "8", "9"],
    "correctOptionIndex": 2
  },
  {
    "text": "What is 3²?",
    "options": ["6", "9", "12", "15"],
    "correctOptionIndex": 1
  }
]
```

### Example 3: True/False Style (with 4 options)

```json
[
  {
    "text": "The sun rises in the east.",
    "options": ["True", "False", "Sometimes", "Never"],
    "correctOptionIndex": 0
  },
  {
    "text": "Water boils at 100°C at sea level.",
    "options": ["True", "False", "Depends", "Unknown"],
    "correctOptionIndex": 0
  }
]
```

## Using AI to Generate Questions

### With ChatGPT:

```
Create 10 multiple choice questions about JavaScript basics in this exact JSON format:
[
  {
    "text": "question here",
    "options": ["option1", "option2", "option3", "option4"],
    "correctOptionIndex": 0
  }
]

Make sure:
- Each question has exactly 4 options
- correctOptionIndex is 0, 1, 2, or 3
- Use proper JSON syntax with quotes and commas
```

Then copy the AI's response and paste it directly!

## Common Mistakes

### ❌ Mistake 1: Forgot the brackets

```json
{
  "text": "Question?",
  "options": ["A", "B", "C", "D"],
  "correctOptionIndex": 0
}
```

**Fix**: Add `[` at start and `]` at end

### ❌ Mistake 2: Missing comma between questions

```json
[
  {"text": "Q1?", "options": ["A","B","C","D"], "correctOptionIndex": 0}
  {"text": "Q2?", "options": ["A","B","C","D"], "correctOptionIndex": 1}
]
```

**Fix**: Add comma after first question object

### ❌ Mistake 3: Wrong index number

```json
[
  {
    "text": "Pick B",
    "options": ["A", "B", "C", "D"],
    "correctOptionIndex": 2 // This is "C", not "B"!
  }
]
```

**Fix**: Remember: A=0, B=1, C=2, D=3

### ❌ Mistake 4: Only 2 or 3 options

```json
[
  {
    "text": "True or False?",
    "options": ["True", "False"],
    "correctOptionIndex": 0
  }
]
```

**Fix**: Always provide exactly 4 options (add filler options if needed)

## Pro Tips

1. **Test with one question first** - Make sure your format works before pasting 50 questions

2. **Use JSON validator** - Paste your JSON at jsonlint.com before using it

3. **Keep a template** - Save the format in a text file for quick copy-paste

4. **Combine methods** - You can paste JSON AND add manual questions in the same quiz

5. **AI is your friend** - Use ChatGPT/Claude to generate questions in this format

## Troubleshooting

### "Invalid JSON format"

- Check for missing commas
- Check for missing quotes
- Check for extra commas at the end
- Validate at jsonlint.com

### "No valid questions found"

- Check each question has `text`, `options`, and `correctOptionIndex`
- Check options array has exactly 4 items
- Check correctOptionIndex is 0, 1, 2, or 3

### "JSON must be an array"

- Wrap your questions in `[` and `]`
- Even single questions need to be in an array

## Need More Help?

See the full documentation: `JSON_QUESTIONS_FORMAT.md`
