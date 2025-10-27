import { useState } from 'react';
import { Attempt, Test, User } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface TestAttendanceViewProps {
  attempts: Attempt[];
  tests: Test[];
  students: User[];
}

const TestAttendanceView = ({ attempts, tests, students }: TestAttendanceViewProps) => {
  const [selectedTestId, setSelectedTestId] = useState<string | null>(null);

  const getTestName = (testId: string) => tests.find(t => t.id === testId)?.title || 'Unknown';

  const selectedTest = tests.find(t => t.id === selectedTestId);

  const assignedStudents = selectedTest
    ? students.filter(s => s.semester === selectedTest.assignedTo.semester)
    : students;

  const filteredAttempts = selectedTestId
    ? attempts.filter(a => a.testId === selectedTestId)
    : attempts;

  const studentIdsWithAttempts = new Set(filteredAttempts.map(a => a.studentId));
  const attendedStudents = assignedStudents.filter(s => studentIdsWithAttempts.has(s.id));
  const notAttendedStudents = assignedStudents.filter(s => !studentIdsWithAttempts.has(s.id));

  const studentAttempts = attendedStudents.map(student => {
    const studentAttemptsList = filteredAttempts.filter(a => a.studentId === student.id);
    return {
      student,
      attempts: studentAttemptsList
    };
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Select onValueChange={(value) => setSelectedTestId(value === 'all' ? null : value)} value={selectedTestId || 'all'}>
          <SelectTrigger className="w-[280px]">
            <SelectValue placeholder="Select a test to view attendance" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tests</SelectItem>
            {tests.map(test => (
              <SelectItem key={test.id} value={test.id}>
                {test.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Tabs defaultValue="attended" className="space-y-4">
        <TabsList>
          <TabsTrigger value="attended" className="gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Attended ({attendedStudents.length})
          </TabsTrigger>
          <TabsTrigger value="not-attended" className="gap-2">
            <XCircle className="w-4 h-4" />
            Not Attended ({notAttendedStudents.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="attended">
          <Card>
            <CardHeader>
              <CardTitle>
                {selectedTest ? `Students Who Attended "${selectedTest.title}"` : 'Students Who Attended Tests'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {studentAttempts.length === 0 ? (
                <div className="text-center text-muted-foreground py-6">
                  {selectedTestId ? 'No students have attended this test yet.' : 'No students have attended any tests yet.'}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student Name</TableHead>
                      <TableHead>Enrollment No.</TableHead>
                      <TableHead>Test</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Time Taken</TableHead>
                      <TableHead>Suspicious Events</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentAttempts.flatMap(({ student, attempts: studentAttemptsList }) =>
                      studentAttemptsList.map((attempt) => {
                        const suspiciousCount = attempt.suspiciousEvents.length;
                        return (
                          <TableRow key={attempt.id}>
                            <TableCell className="font-medium">{student.name}</TableCell>
                            <TableCell>{student.enrollmentNumber || 'N/A'}</TableCell>
                            <TableCell>{getTestName(attempt.testId)}</TableCell>
                            <TableCell>
                              <Badge variant={attempt.score >= 70 ? 'default' : 'secondary'}>
                                {attempt.score}%
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {Math.round((new Date(attempt.finishedAt).getTime() - new Date(attempt.startedAt).getTime()) / 60000)} min
                            </TableCell>
                            <TableCell>
                              {suspiciousCount > 0 ? (
                                <Badge variant="destructive" className="gap-1">
                                  <AlertTriangle className="w-3 h-3" />
                                  {suspiciousCount}
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="gap-1">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Clean
                                </Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="not-attended">
          <Card>
            <CardHeader>
              <CardTitle>
                {selectedTest ? `Students Who Did Not Attend "${selectedTest.title}"` : 'Students Who Haven\'t Attended Any Tests'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {notAttendedStudents.length === 0 ? (
                <div className="text-center text-muted-foreground py-6">
                  {selectedTestId ? 'All assigned students have attended this test.' : 'All students have attended at least one test.'}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Enrollment No.</TableHead>
                      <TableHead>Register No.</TableHead>
                      <TableHead>Semester</TableHead>
                      <TableHead>Section</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {notAttendedStudents.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell>{student.email}</TableCell>
                        <TableCell>{student.enrollmentNumber || 'N/A'}</TableCell>
                        <TableCell>{student.registerNumber || 'N/A'}</TableCell>
                        <TableCell>
                          <Badge variant="outline">Semester {student.semester}</Badge>
                        </TableCell>
                        <TableCell>{student.section}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TestAttendanceView;