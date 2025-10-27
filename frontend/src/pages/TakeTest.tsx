import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Test, Question, Answer, SuspiciousEvent, Attempt } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { AlertTriangle, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const TakeTest = () => {
  const { testId, shareToken } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [test, setTest] = useState<Test | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [suspiciousEvents, setSuspiciousEvents] = useState<SuspiciousEvent[]>([]);
  const [startTime] = useState(new Date().toISOString());
  const [timeLeft, setTimeLeft] = useState(0);
  const [actualTestId, setActualTestId] = useState<string | null>(null);

  useEffect(() => {
    if (shareToken) {
      // First resolve the share token to get the actual test ID
      resolveShareToken();
    } else if (testId) {
      setActualTestId(testId);
    }
  }, [testId, shareToken]);

  useEffect(() => {
    if (actualTestId) {
      startAttempt();
      setupAntiCheat();
    }
    
    return () => {
    };
  }, [actualTestId]);

  const resolveShareToken = async () => {
    if (!shareToken) return;
    try {
      const res = await fetch(`/api/tests/share/${shareToken}`, { credentials: 'include' });
      if (!res.ok) {
        toast.error('Invalid or expired share link');
        navigate('/dashboard');
        return;
      }
      const data = await res.json();
      setActualTestId(data.testId);
    } catch (err) {
      toast.error('Failed to access test via share link');
      navigate('/dashboard');
    }
  };

  useEffect(() => {
    if (timeLeft <= 0 && test) {
      submitTest();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, test]);

  const startAttempt = async () => {
    if (!actualTestId || !user) return;
    try {
      const res = await fetch(`/api/tests/${actualTestId}/start`, { method: 'POST', credentials: 'include' });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err?.error || 'Unable to start test');
        navigate('/dashboard');
        return;
      }
      const data = await res.json();
      // data: { attemptId, questions, durationSeconds, startedAt }
      setAttemptId(data.attemptId);
      setTest({ id: actualTestId, title: '', description: '', assignedTo: { semester: '' }, questions: data.questions.map((q: any) => q.id), durationMinutes: Math.ceil((data.durationSeconds || 0)/60), attemptsAllowed: 1, shuffleQuestions: false, shuffleOptions: false, startAt: data.startedAt, endAt: '' } as Test);
      setQuestions(data.questions.map((q: any) => ({ id: q.id, text: q.text, options: q.options, correctOptionIndex: 0, createdBy: '', createdAt: '' } as Question)));
      setTimeLeft(data.durationSeconds || 0);
      setAnswers(data.questions.map((q: any) => ({ questionId: q.id, selectedOption: -1, timeTakenSec: 0 })));
    } catch (err) {
      toast.error('Failed to start test');
      navigate('/dashboard');
    }
  };

  const setupAntiCheat = () => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        logSuspiciousEvent('tab-switch');
        toast.error('Tab switching detected!');
      }
    };

    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      logSuspiciousEvent('copy-attempt');
      toast.error('Copying is not allowed');
    };

    const handlePaste = (e: ClipboardEvent) => {
      e.preventDefault();
      logSuspiciousEvent('paste-attempt');
      toast.error('Pasting is not allowed');
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      logSuspiciousEvent('context-menu');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);
    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  };

  const logSuspiciousEvent = (type: SuspiciousEvent['type']) => {
    setSuspiciousEvents((prev) => [
      ...prev,
      { type, timestamp: new Date().toISOString() },
    ]);
  };

  const handleAnswer = (optionIndex: number) => {
    const updated = [...answers];
    updated[currentQuestionIndex] = {
      ...updated[currentQuestionIndex],
      selectedOption: optionIndex,
    };
    setAnswers(updated);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const submitTest = () => {
    if (!actualTestId || !user || !attemptId) return;

    const payload = { attemptId, answers, suspiciousEvents };
    fetch(`/api/tests/${actualTestId}/submit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(payload) })
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.json();
          toast.error(err?.error || 'Submit failed');
          return;
        }
        const data = await res.json();
        toast.success(`Test submitted! Your score: ${data.score}%`);
        navigate('/dashboard');
      })
      .catch(() => {
        toast.error('Submit failed');
      });
  };

  if (!test || questions.length === 0) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/10 p-4">
      <div className="max-w-4xl mx-auto space-y-4">
        <Card className="border-2 border-accent/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">{test.title}</CardTitle>
              <div className="flex items-center gap-4">
                {suspiciousEvents.length > 0 && (
                  <Badge variant="destructive" className="gap-1">
                    <AlertTriangle className="w-4 h-4" />
                    {suspiciousEvents.length} warnings
                  </Badge>
                )}
                <Badge variant="outline" className="gap-1 text-lg px-4 py-2">
                  <Clock className="w-5 h-5" />
                  {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                </Badge>
              </div>
            </div>
            <Progress value={progress} className="h-2" />
            <p className="text-sm text-muted-foreground">
              Question {currentQuestionIndex + 1} of {questions.length}
            </p>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-normal">{currentQuestion.text}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(index)}
                className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                  currentAnswer.selectedOption === index
                    ? 'border-accent bg-accent/10'
                    : 'border-border hover:border-accent/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      currentAnswer.selectedOption === index
                        ? 'border-accent bg-accent'
                        : 'border-muted-foreground'
                    }`}
                  >
                    {currentAnswer.selectedOption === index && (
                      <div className="w-3 h-3 rounded-full bg-accent-foreground" />
                    )}
                  </div>
                  <span>{option}</span>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        <div className="flex justify-between">
          <Button
            onClick={previousQuestion}
            disabled={currentQuestionIndex === 0}
            variant="outline"
          >
            Previous
          </Button>
          {currentQuestionIndex === questions.length - 1 ? (
            <Button onClick={submitTest} className="bg-accent hover:bg-accent/90">
              Submit Test
            </Button>
          ) : (
            <Button onClick={nextQuestion}>Next</Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TakeTest;
