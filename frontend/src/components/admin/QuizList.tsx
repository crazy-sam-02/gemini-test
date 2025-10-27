import { Test } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Users, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

interface QuizListProps {
  tests: Test[];
  onUpdate: () => void;
}

const QuizList = ({ tests }: QuizListProps) => {
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState<Test | null>(null);
  const [shareLink, setShareLink] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleShare = async (test: Test) => {
    setSelectedTest(test);
    setIsGenerating(true);
    setShareDialogOpen(true);

    try {
      const response = await fetch(`/api/tests/${test.id}/share`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to generate share link');
      }

      const data = await response.json();
      const fullLink = `${window.location.origin}/test/share/${data.shareToken}`;
      setShareLink(fullLink);
    } catch (error) {
      toast.error('Failed to generate share link');
      setShareDialogOpen(false);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareLink);
    toast.success('Link copied to clipboard!');
  };

  if (tests.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 text-center text-muted-foreground">
          No tests created yet. Click "Create New Test" to get started.
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        {tests.map((test) => (
          <Card key={test.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{test.title}</CardTitle>
                  <CardDescription className="mt-1">{test.description}</CardDescription>
                </div>
                <Badge variant="secondary">{test.questions.length} Q</Badge>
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
                    <Users className="w-4 h-4" />
                    <span>Semester {test.assignedTo.semester}</span>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleShare(test)}
                  className="ml-2"
                >
                  <Share2 className="w-4 h-4 mr-1" />
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Test Link</DialogTitle>
            <DialogDescription>
              Share this link with students to give them direct access to the test.
              {selectedTest && ` Test: ${selectedTest.title}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {isGenerating ? (
              <div className="text-center py-4 text-muted-foreground">
                Generating share link...
              </div>
            ) : (
              <>
                <div className="flex gap-2">
                  <Input
                    value={shareLink}
                    readOnly
                    className="flex-1"
                    onClick={(e) => e.currentTarget.select()}
                  />
                  <Button onClick={copyToClipboard}>
                    Copy
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Students can log in and use this link to access the test directly, even if it's not assigned to their semester.
                </p>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default QuizList;
