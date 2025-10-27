import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LogOut, Plus, Users, FileText, BarChart } from 'lucide-react';
import { Test, User, Attempt } from '@/types';
import CreateQuizDialog from './CreateQuizDialog';
import QuizList from './QuizList';
import StudentList from './StudentList';
import ResultsView from './ResultsView';
import TestAttendanceView from './TestAttendanceView';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [tests, setTests] = useState<Test[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [showCreateQuiz, setShowCreateQuiz] = useState(false);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = () => {
    if (!user) return;

    const fetchAll = async () => {
      try {
        // tests
        const tRes = await fetch('/api/tests', { credentials: 'include' });
        const tData = await tRes.json();
        console.log('Fetched tests:', tData.tests?.length || 0);
        console.log('Current user ID:', user.id);
        console.log('First test createdBy:', tData.tests?.[0]?.createdBy);
        
        // Filter tests created by current admin
        // Handle both cases: createdBy as object with id, or createdBy as string (ObjectId)
        const myTests = Array.isArray(tData.tests) 
          ? tData.tests.filter((t: Test) => {
              const creatorId = typeof t.createdBy === 'string' 
                ? t.createdBy 
                : (t.createdBy as any)?.id;
              console.log('Test:', t.title, 'createdBy:', creatorId, 'matches:', creatorId === user.id);
              return creatorId === user.id;
            }) 
          : [];
        
        console.log('My tests after filtering:', myTests.length);

        // users (students in same semester)
        const uRes = await fetch(`/api/users?role=student&semester=${encodeURIComponent(user.semester)}`, { credentials: 'include' });
        const uData = await uRes.json();
        const myStudents = Array.isArray(uData.users) ? uData.users : [];

        // attempts
        const aRes = await fetch('/api/attempts', { credentials: 'include' });
        const aData = await aRes.json();
        const allAttempts = Array.isArray(aData.attempts) ? aData.attempts : [];

        setTests(myTests);
        setStudents(myStudents);
        setAttempts(allAttempts as Attempt[]);
      } catch (err) {
        console.error('Error loading admin data:', err);
        // fallback to empty
        setTests([]);
        setStudents([]);
        setAttempts([]);
      }
    };

    fetchAll();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
              <p className="text-sm text-muted-foreground">
                {user?.name} • Semester {user?.semester}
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
              <CardTitle className="text-sm font-medium">Total Tests</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tests.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{students.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Attempts</CardTitle>
              <BarChart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{attempts.length}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="tests" className="space-y-4">
          <TabsList>
            <TabsTrigger value="tests">All Tests</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
          </TabsList>

          <TabsContent value="tests" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Test Management</h2>
              <Button onClick={() => setShowCreateQuiz(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create New Test
              </Button>
            </div>
            <QuizList tests={tests} onUpdate={loadData} />
          </TabsContent>

          <TabsContent value="students">
            <StudentList students={students} />
          </TabsContent>

          <TabsContent value="attendance">
            <TestAttendanceView attempts={attempts} tests={tests} students={students} />
          </TabsContent>

          <TabsContent value="results">
            <ResultsView attempts={attempts} tests={tests} students={students} />
          </TabsContent>
        </Tabs>
      </main>

      <CreateQuizDialog
        open={showCreateQuiz}
        onOpenChange={setShowCreateQuiz}
        onSuccess={loadData}
      />
    </div>
  );
};

export default AdminDashboard;
