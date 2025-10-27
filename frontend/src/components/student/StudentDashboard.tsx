import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, Clock, FileText, CheckCircle } from 'lucide-react';
import { Test, Attempt } from '@/types';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';

const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const [availableTests, setAvailableTests] = useState<Test[]>([]);
  const [myAttempts, setMyAttempts] = useState<Attempt[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetch('/api/tests', { credentials: 'include' })
        .then(res => res.json())
        .then(data => setAvailableTests(data.tests));

      fetch('/api/attempts/my', { credentials: 'include' })
        .then(res => res.json())
        .then(data => setMyAttempts(data.attempts));
    }
  }, [user]);

  const getAttemptCount = (testId: string) => {
    return myAttempts.filter(a => a.testId === testId).length;
  };

  const canAttempt = (test: Test) => {
    return getAttemptCount(test.id) < test.attemptsAllowed;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Student Dashboard</h1>
              <p className="text-sm text-muted-foreground">
                {user?.name} • Semester {user?.semester} • {user?.enrollmentNumber}
              </p>
            </div>
            <Button variant="outline" onClick={logout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available Tests</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{availableTests.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{myAttempts.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {myAttempts.length > 0
                  ? Math.round(myAttempts.reduce((sum, a) => sum + a.score, 0) / myAttempts.length)
                  : 0}%
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">Available Tests</h2>
            {availableTests.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  No tests available at the moment.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {availableTests.map((test) => {
                  const attemptCount = getAttemptCount(test.id);
                  const canTake = canAttempt(test);
                  
                  return (
                    <Card key={test.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg">{test.title}</CardTitle>
                            <CardDescription className="mt-1">{test.description}</CardDescription>
                          </div>
                          <Badge variant={canTake ? 'default' : 'secondary'}>
                            {attemptCount}/{test.attemptsAllowed}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>{test.durationMinutes} min</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <FileText className="w-4 h-4" />
                              <span>{test.questions.length} questions</span>
                            </div>
                          </div>
                          <Button
                            onClick={() => navigate(`/test/${test.id}`)}
                            disabled={!canTake}
                            size="sm"
                          >
                            {canTake ? 'Start Test' : 'Completed'}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">My Results</h2>
            {myAttempts.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  No test attempts yet.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {myAttempts.map((attempt) => {
                  const test = availableTests.find(t => t.id === attempt.testId);
                  return (
                    <Card key={attempt.id}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{test?.title || 'Unknown Test'}</CardTitle>
                          <Badge variant={attempt.score >= 70 ? 'default' : 'secondary'}>
                            Score: {attempt.score}%
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="text-sm text-muted-foreground">
                          Completed on {new Date(attempt.finishedAt).toLocaleDateString()} at{' '}
                          {new Date(attempt.finishedAt).toLocaleTimeString()}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
