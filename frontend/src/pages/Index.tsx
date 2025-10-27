import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { GraduationCap, Shield, Users, FileText } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <nav className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-8 h-8 text-primary" />
              <span className="text-xl font-bold">TestHub</span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => navigate('/login')}>
                Login
              </Button>
              <Button onClick={() => navigate('/register')}>
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-16">
        <div className="text-center space-y-6 mb-16">
          <h1 className="text-5xl font-bold tracking-tight">
            Intelligent Test Management
            <span className="block text-accent mt-2">For Modern Education</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            A strict and secure online testing platform designed for college students and faculty.
          </p>
          <Button size="lg" onClick={() => navigate('/register')} className="mt-4">
            Start Testing Now
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="text-center space-y-3 p-6 rounded-lg bg-card border">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">Anti-Cheat Protection</h3>
            <p className="text-sm text-muted-foreground">
              Advanced monitoring with fullscreen mode, tab tracking, and suspicious activity detection
            </p>
          </div>

          <div className="text-center space-y-3 p-6 rounded-lg bg-card border">
            <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6 text-accent" />
            </div>
            <h3 className="text-lg font-semibold">Easy Test Creation</h3>
            <p className="text-sm text-muted-foreground">
              Create quizzes manually with intuitive interface and manage questions effortlessly
            </p>
          </div>

          <div className="text-center space-y-3 p-6 rounded-lg bg-card border">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">Role-Based Access</h3>
            <p className="text-sm text-muted-foreground">
              Separate dashboards for admins and students with department-specific access control
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
