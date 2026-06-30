'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { Sparkles, ArrowRight, Github, Chrome, Loader2 } from 'lucide-react';

export default function SignupPage() {
  const { signup, isAuthenticated } = useAuth();
  const router = useRouter();

  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [acceptTerms, setAcceptTerms] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (isAuthenticated) {
      router.replace('/home');
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptTerms) {
      setError('You must accept the terms of service.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    const success = await signup(fullName, email, password);
    setIsSubmitting(false);

    if (success) {
      router.replace('/home');
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      {/* Left panel: form */}
      <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-16">
        {/* Header Logo */}
        <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight w-max">
          <Sparkles className="h-5 w-5 text-primary" />
          <span>TaskSaathi</span>
        </Link>

        {/* Form container */}
        <div className="w-full max-w-md mx-auto my-auto py-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">Create an account</h1>
            <p className="text-sm text-muted-foreground">
              Start planning your tasks with calm clarity.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-muted-foreground">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-muted-foreground">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@company.com"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-muted-foreground">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-muted-foreground">Confirm Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-semibold text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="h-4 w-4 rounded border-border bg-card text-primary"
                />
                I accept the terms and conditions
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center justify-center gap-2 w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Register Now <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* OAuth Separator */}
          <div className="relative flex items-center justify-center my-4">
            <span className="absolute w-full border-t border-border" />
            <span className="relative bg-[#0a0f1e] px-3 text-xs text-muted-foreground font-semibold">
              Or sign up with
            </span>
          </div>

          {/* Social signup buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => signup('Google User', 'google.user@gmail.com', 'supersecret')}
              className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card/50 py-2.5 text-sm font-semibold hover:bg-card transition-colors"
            >
              <Chrome className="h-4 w-4 text-red-500" /> Google
            </button>
            <button
              onClick={() => signup('GitHub User', 'github.user@gmail.com', 'supersecret')}
              className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card/50 py-2.5 text-sm font-semibold hover:bg-card transition-colors"
            >
              <Github className="h-4 w-4" /> GitHub
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Login here
          </Link>
        </p>
      </div>

      {/* Right panel: graphic backdrop & onboarding guide */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-l border-border bg-[linear-gradient(135deg,rgba(99,102,241,0.12),rgba(16,185,129,0.08))] p-16 lg:flex">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(40%_40%_at_50%_50%,hsl(var(--primary)/0.15),transparent)]"
        />

        <div className="relative space-y-4">
          <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Intelligent schedule support
          </span>
          <h2 className="text-4xl font-semibold leading-tight tracking-tight text-foreground">
            Schedule work based on your habits.
          </h2>
        </div>

        {/* Informative Step Guide card */}
        <div className="relative space-y-4 rounded-2xl border border-border/80 bg-card/80 p-6 shadow-sm backdrop-blur">
          <h4 className="text-sm font-semibold text-foreground">How it works:</h4>
          <div className="grid gap-3">
            {[
              { num: '1', title: 'Capture inputs', desc: 'Scan PDFs, record voice, or sync calendars.' },
              { num: '2', title: 'AI breakdown', desc: 'Extract assignments, break subtasks, and analyze risk.' },
              { num: '3', title: 'Auto scheduling', desc: 'Blocks time during your peak focus hours.' },
            ].map((step, idx) => (
              <div key={idx} className="flex gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
                  {step.num}
                </span>
                <div>
                  <p className="text-xs font-semibold text-foreground">{step.title}</p>
                  <p className="text-2xs text-muted-foreground">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <blockquote className="relative border-l-2 border-primary pl-4 space-y-2">
          <p className="text-sm italic text-muted-foreground">
            &ldquo;Before TaskSaathi, I felt like my work was always a step behind. Now I have a calmer plan that helps me stay on track and finish what matters.&rdquo;
          </p>
          <cite className="block text-xs font-semibold text-foreground">&mdash; Student, Stanford University</cite>
        </blockquote>
      </div>
    </div>
  );
}
