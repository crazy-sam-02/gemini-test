# JSON Questions Format Guide

## Overview

You can now paste questions directly in JSON format when creating a quiz, instead of uploading a file.

## How to Use

1. Go to **Admin Dashboard** → **Create New Test**
2. Fill in test details (title, duration, etc.)
3. Click **Next: Add Questions**
4. Select the **"Paste JSON"** tab
5. Paste your questions in the textarea
6. Click **"Add Questions from JSON"**

## JSON Format

### Required Structure

The JSON must be an **array of question objects**. Each question object must have:

- `text` (string): The question text
- `options` (array): Exactly 4 answer options (strings)
- `correctOptionIndex` (number): Index of the correct option (0-3)

### Example: Single Question

```json
[
  {
    "text": "What is 2+2?",
    "options": ["3", "4", "5", "6"],
    "correctOptionIndex": 1
  }
]
```

### Example: Multiple Questions

```json
[
  {
    "text": "What is the capital of France?",
    "options": ["London", "Berlin", "Paris", "Madrid"],
    "correctOptionIndex": 2
  },
  {
    "text": "Who wrote 'Romeo and Juliet'?",
    "options": [
      "Charles Dickens",
      "William Shakespeare",
      "Jane Austen",
      "Mark Twain"
    ],
    "correctOptionIndex": 1
  },
  {
    "text": "What is the largest planet in our solar system?",
    "options": ["Earth", "Mars", "Jupiter", "Saturn"],
    "correctOptionIndex": 2
  }
]
```

### Example: Math Questions

```json
[
  {
    "text": "If a shirt costs $40 and is discounted by 25%, what is the final price?",
    "options": ["$30", "$35", "$32", "$28"],
    "correctOptionIndex": 0
  },
  {
    "text": "What is 15% of 200?",
    "options": ["25", "30", "35", "40"],
    "correctOptionIndex": 1
  },
  {
    "text": "A product is sold for $120 with a 20% profit margin. What was the cost price?",
    "options": ["$96", "$100", "$105", "$110"],
    "correctOptionIndex": 1
  }
]
```

### Example: Computer Science Questions

```json
[
  {
    "text": "Which data structure uses LIFO (Last In First Out)?",
    "options": ["Queue", "Stack", "Array", "Linked List"],
    "correctOptionIndex": 1
  },
  {
    "text": "What does HTML stand for?",
    "options": [
      "Hyper Text Markup Language",
      "High Tech Modern Language",
      "Home Tool Markup Language",
      "Hyperlinks and Text Markup Language"
    ],
    "correctOptionIndex": 0
  },
  {
    "text": "Which of the following is a JavaScript framework?",
    "options": ["Django", "React", "Flask", "Laravel"],
    "correctOptionIndex": 1
  }
]
```

## Important Notes

### Index Numbering

- Options are **zero-indexed**
- First option = index 0
- Second option = index 1
- Third option = index 2
- Fourth option = index 3

### Example:

```json
{
  "text": "Which is correct?",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctOptionIndex": 2 // This means "Option C" is correct
}
```

### Validation Rules

✅ **Valid:**

- Exactly 4 options
- `correctOptionIndex` between 0-3
- All required fields present
- Valid JSON syntax

❌ **Invalid:**

```json
// Missing required field
{
  "text": "What is 2+2?",
  "options": ["3", "4", "5", "6"]
  // Missing correctOptionIndex
}

// Wrong number of options
{
  "text": "True or False?",
  "options": ["True", "False"],  // Only 2 options (need 4)
  "correctOptionIndex": 0
}

// Invalid correctOptionIndex
{
  "text": "Pick one",
  "options": ["A", "B", "C", "D"],
  "correctOptionIndex": 5  // Out of range (max is 3)
}
```

## Tips

1. **Use a JSON Validator**: Before pasting, validate your JSON at [jsonlint.com](https://jsonlint.com)

2. **Format for Readability**: Use proper indentation to avoid syntax errors

3. **Test with One Question**: Start with a single question to ensure format is correct

4. **Copy from Template**: Use the placeholder text in the textarea as a starting template

5. **Combine with Manual Entry**: You can:
   - Paste JSON questions
   - Add more manually
   - Mix both methods in the same quiz

## Common Errors

### Error: "JSON must be an array of questions"

**Problem**: You provided a single object instead of an array

**Solution**: Wrap your question(s) in square brackets `[]`

```json
// ❌ Wrong
{
  "text": "Question?",
  "options": ["A", "B", "C", "D"],
  "correctOptionIndex": 0
}

// ✅ Correct
[
  {
    "text": "Question?",
    "options": ["A", "B", "C", "D"],
    "correctOptionIndex": 0
  }
]
```

### Error: "Invalid JSON format"

**Problem**: Syntax error in JSON

**Solution**: Check for:

- Missing commas between array items
- Missing quotes around strings
- Extra commas at the end
- Unmatched brackets

### Error: "No valid questions found"

**Problem**: Questions are missing required fields or have invalid values

**Solution**: Ensure each question has:

- `text` (non-empty string)
- `options` (array with exactly 4 items)
- `correctOptionIndex` (number from 0-3)

## Generating Questions with AI

You can use AI tools like ChatGPT to generate questions in this format:

**Prompt Example:**

```
Generate 10 multiple choice questions about [topic] in this JSON format:
[
  {
    "text": "question text",
    "options": ["option1", "option2", "option3", "option4"],
    "correctOptionIndex": 0
  }
]
Each question should have exactly 4 options and correctOptionIndex should be 0-3.
```

## Sample Quiz Templates

### Basic Math Quiz (5 questions)

```json
[
  {
    "text": "What is 7 × 8?",
    "options": ["54", "56", "58", "60"],
    "correctOptionIndex": 1
  },
  {
    "text": "What is 144 ÷ 12?",
    "options": ["10", "11", "12", "13"],
    "correctOptionIndex": 2
  },
  {
    "text": "What is 25% of 80?",
    "options": ["15", "20", "25", "30"],
    "correctOptionIndex": 1
  },
  {
    "text": "If x + 5 = 12, what is x?",
    "options": ["5", "6", "7", "8"],
    "correctOptionIndex": 2
  },
  {
    "text": "What is the square root of 64?",
    "options": ["6", "7", "8", "9"],
    "correctOptionIndex": 2
  }
]
```

### Programming Quiz (5 questions)

```json
[
  {
    "text": "Which keyword is used to define a function in Python?",
    "options": ["function", "def", "func", "define"],
    "correctOptionIndex": 1
  },
  {
    "text": "What does CSS stand for?",
    "options": [
      "Computer Style Sheets",
      "Cascading Style Sheets",
      "Creative Style Sheets",
      "Colorful Style Sheets"
    ],
    "correctOptionIndex": 1
  },
  {
    "text": "Which symbol is used for single-line comments in JavaScript?",
    "options": ["#", "//", "/*", "--"],
    "correctOptionIndex": 1
  },
  {
    "text": "What is the time complexity of binary search?",
    "options": ["O(n)", "O(log n)", "O(n²)", "O(1)"],
    "correctOptionIndex": 1
  },
  {
    "text": "Which HTTP method is used to update a resource?",
    "options": ["GET", "POST", "PUT", "DELETE"],
    "correctOptionIndex": 2
  }
]
```

## Need Help?

If you encounter issues:

1. Validate your JSON syntax
2. Check that all questions have required fields
3. Verify `correctOptionIndex` values are 0-3
4. Use the manual entry tab as a fallback
5. Refer to the examples in this guide
