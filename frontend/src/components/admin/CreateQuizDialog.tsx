import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Question } from '@/types';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface CreateQuizDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const CreateQuizDialog = ({ open, onOpenChange, onSuccess }: CreateQuizDialogProps) => {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [testData, setTestData] = useState({
    title: '',
    description: '',
    durationMinutes: 30,
    attemptsAllowed: 1,
    semester: user?.semester || '',
  });
  const [questions, setQuestions] = useState<Omit<Question, 'id' | 'createdBy' | 'createdAt'>[]>([
    { text: '', options: ['', '', '', ''], correctOptionIndex: 0 },
  ]);
  const [questionIds, setQuestionIds] = useState<string[]>([]);
  const [jsonInput, setJsonInput] = useState('');

  const addQuestion = () => {
    setQuestions([...questions, { text: '', options: ['', '', '', ''], correctOptionIndex: 0 }]);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };
    setQuestions(updated);
  };

  const updateOption = (qIndex: number, oIndex: number, value: string) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex] = value;
    setQuestions(updated);
  };

  const handleFileUpload = (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    // Show loading toast
    const loadingToast = toast.loading(
      file.type === 'application/json' 
        ? 'Processing JSON file...' 
        : 'Extracting questions from document using AI...'
    );

    fetch('/api/tests/upload', {
      method: 'POST',
      credentials: 'include',
      body: formData,
    })
      .then(async (res) => {
        toast.dismiss(loadingToast);
        
        if (!res.ok) {
          const err = await res.json();
          toast.error(err?.error || 'Failed to upload file');
          return;
        }
        
        const data = await res.json();
        const { questionIds, count, method, message } = data;
        
        setQuestionIds(prev => [...prev, ...questionIds]);
        
        // Show success with extraction method
        const methodLabel = method === 'gemini-ai' ? 'AI extraction' : 'text parsing';
        toast.success(
          `${message || `${count} questions added`} (via ${methodLabel})`,
          { duration: 4000 }
        );
      })
      .catch((err) => {
        toast.dismiss(loadingToast);
        toast.error('Failed to upload file: ' + err.message);
      });
  };

  const handleJsonPaste = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      
      // Validate JSON structure
      if (!Array.isArray(parsed)) {
        toast.error('JSON must be an array of questions');
        return;
      }

      const validQuestions = parsed.map((q: any) => {
        // Support new format: { "question": "...", "options": [...], "answer": "..." }
        if (q.question && q.answer && !q.text) {
          const text = q.question;
          const options = Array.isArray(q.options) ? q.options : [];
          let correctOptionIndex = 0;
          
          // Find the answer in options
          if (typeof q.answer === 'string') {
            const idx = options.findIndex((opt: string) => 
              opt && opt.trim().toLowerCase() === q.answer.trim().toLowerCase()
            );
            if (idx >= 0) correctOptionIndex = idx;
          } else if (typeof q.answer === 'number') {
            correctOptionIndex = Math.max(0, Math.min(options.length - 1, q.answer - 1));
          }
          
          return { text, options, correctOptionIndex };
        }
        
        // Support old format: { "text": "...", "options": [...], "correctOptionIndex": ... }
        if (q.text && Array.isArray(q.options) && typeof q.correctOptionIndex === 'number') {
          return { text: q.text, options: q.options, correctOptionIndex: q.correctOptionIndex };
        }
        
        return null;
      }).filter((q: any) => {
        return q && q.text && 
               Array.isArray(q.options) && 
               q.options.length === 4 && 
               typeof q.correctOptionIndex === 'number' &&
               q.correctOptionIndex >= 0 && 
               q.correctOptionIndex < 4;
      });

      if (validQuestions.length === 0) {
        toast.error('No valid questions found. Each question must have: question/text, options (array of 4), and answer/correctOptionIndex');
        return;
      }

      // Add to existing questions
      setQuestions(prev => [...prev.filter(q => q.text), ...validQuestions]);
      toast.success(`${validQuestions.length} questions added from JSON`);
      setJsonInput(''); // Clear input after successful parse
    } catch (error) {
      toast.error('Invalid JSON format. Please check your syntax.');
    }
  };

  const handleSubmit = () => {
    if (!testData.title) {
      toast.error('Please fill all fields');
      return;
    }

    const manualQuestions = questions.filter(q => q.text && q.options.every(o => o));
    const allQuestions = [...questionIds.map(id => String(id)), ...manualQuestions];

    if (allQuestions.length === 0) {
      toast.error('Please add at least one question');
      return;
    }

    const payload = {
      title: testData.title,
      description: testData.description,
      durationMinutes: testData.durationMinutes,
      attemptsAllowed: testData.attemptsAllowed,
      shuffleQuestions: true,
      shuffleOptions: true,
      assignedTo: { semester: testData.semester },
      startAt: new Date().toISOString(),
      endAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      questions: allQuestions,
    };

    fetch('/api/tests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload)
    })
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.json();
          toast.error(err?.error || 'Failed to create test');
          return;
        }
        toast.success('Test created successfully');
        onSuccess();
        onOpenChange(false);
        resetForm();
      })
      .catch(() => {
        toast.error('Failed to create test');
      });
  };

  const resetForm = () => {
    setStep(1);
    setTestData({
      title: '',
      description: '',
      durationMinutes: 30,
      attemptsAllowed: 1,
      semester: user?.semester || '',
    });
    setQuestions([{ text: '', options: ['', '', '', ''], correctOptionIndex: 0 }]);
    setQuestionIds([]);
    setJsonInput('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Test</DialogTitle>
          <DialogDescription>
            {step === 1 ? 'Enter test details' : 'Add questions to your test'}
          </DialogDescription>
        </DialogHeader>

        {step === 1 ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Test Title</Label>
              <Input
                id="title"
                value={testData.title}
                onChange={(e) => setTestData({ ...testData, title: e.target.value })}
                placeholder="e.g., Profit and Loss Quiz"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={testData.description}
                onChange={(e) => setTestData({ ...testData, description: e.target.value })}
                placeholder="Brief description of the test"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={testData.durationMinutes}
                  onChange={(e) => setTestData({ ...testData, durationMinutes: parseInt(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="attempts">Attempts Allowed</Label>
                <Input
                  id="attempts"
                  type="number"
                  value={testData.attemptsAllowed}
                  onChange={(e) => setTestData({ ...testData, attemptsAllowed: parseInt(e.target.value) })}
                />
              </div>
            </div>
            <Button onClick={() => setStep(2)} className="w-full">
              Next: Add Questions
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Tabs defaultValue="manual">
              <TabsList>
                <TabsTrigger value="manual">Manual Entry</TabsTrigger>
                <TabsTrigger value="json">Paste JSON</TabsTrigger>
                <TabsTrigger value="upload">Upload File</TabsTrigger>
              </TabsList>
              <TabsContent value="manual">
                {questions.map((q, qIndex) => (
                  <Card key={qIndex}>
                    <CardContent className="pt-6 space-y-4">
                      <div className="flex items-start justify-between">
                        <Label>Question {qIndex + 1}</Label>
                        {questions.length > 1 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeQuestion(qIndex)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                      <Textarea
                        value={q.text}
                        onChange={(e) => updateQuestion(qIndex, 'text', e.target.value)}
                        placeholder="Enter question text"
                      />
                      <div className="space-y-2">
                        {q.options.map((opt, oIndex) => (
                          <div key={oIndex} className="flex gap-2 items-center">
                            <Input
                              value={opt}
                              onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                              placeholder={`Option ${oIndex + 1}`}
                            />
                            <input
                              type="radio"
                              name={`correct-${qIndex}`}
                              checked={q.correctOptionIndex === oIndex}
                              onChange={() => updateQuestion(qIndex, 'correctOptionIndex', oIndex)}
                              className="w-4 h-4"
                            />
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
                <Button onClick={addQuestion} variant="outline" className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Question
                </Button>
              </TabsContent>
              <TabsContent value="json">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="json-input">Paste Questions in JSON Format</Label>
                    <Textarea
                      id="json-input"
                      value={jsonInput}
                      onChange={(e) => setJsonInput(e.target.value)}
                      placeholder={`[\n  {\n    "question": "What is AI?",\n    "options": ["Artificial Intelligence", "Advanced Internet", "Automated Input", "Artificial Interaction"],\n    "answer": "Artificial Intelligence"\n  },\n  {\n    "question": "What is 2+2?",\n    "options": ["3", "4", "5", "6"],\n    "answer": "4"\n  }\n]`}
                      className="min-h-[300px] font-mono text-sm"
                    />
                  </div>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p><strong>Format:</strong> JSON array of question objects</p>
                    <p><strong>Supported formats:</strong></p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li><strong>New format:</strong> <code>{`{"question": "...", "options": [...], "answer": "..."}`}</code></li>
                      <li><strong>Old format:</strong> <code>{`{"text": "...", "options": [...], "correctOptionIndex": 0}`}</code></li>
                      <li>Options must be an array of exactly 4 strings</li>
                      <li>Answer can be the text of the correct option or its index (0-3)</li>
                    </ul>
                  </div>
                  <Button onClick={handleJsonPaste} className="w-full">
                    Add Questions from JSON
                  </Button>
                </div>
              </TabsContent>
              <TabsContent value="upload">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="json-upload">Upload JSON File</Label>
                    <Input 
                      id="json-upload" 
                      type="file" 
                      accept=".json" 
                      onChange={(e) => e.target.files && handleFileUpload(e.target.files[0])} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="doc-upload">Upload Document (.pdf, .doc, .docx)</Label>
                    <Input 
                      id="doc-upload" 
                      type="file" 
                      accept=".pdf,.doc,.docx" 
                      onChange={(e) => e.target.files && handleFileUpload(e.target.files[0])} 
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
            <div className="flex gap-2">
              <Button onClick={() => setStep(1)} variant="outline" className="flex-1">
                Back
              </Button>
              <Button onClick={handleSubmit} className="flex-1">
                Create Test
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CreateQuizDialog;
