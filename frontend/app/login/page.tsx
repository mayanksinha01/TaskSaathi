'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { Sparkles, ArrowRight, Github, Chrome, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const router = useRouter();

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [rememberMe, setRememberMe] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (isAuthenticated) {
      router.replace('/home');
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    const success = await login(email, password, rememberMe);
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
        <div className="w-full max-w-md mx-auto my-auto py-12 space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">Welcome back</h1>
            <p className="text-sm text-muted-foreground">
              Sign in to your productivity companion.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-muted-foreground">Email address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-semibold text-muted-foreground">Password</label>
                <button
                  type="button"
                  onClick={() => alert('Mock password reset sent.')}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-semibold text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-border bg-card text-primary"
                />
                Remember me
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
                  Sign In <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* OAuth Separator */}
          <div className="relative flex items-center justify-center my-4">
            <span className="absolute w-full border-t border-border" />
            <span className="relative bg-[#0a0f1e] px-3 text-xs text-muted-foreground font-semibold">
              Or continue with
            </span>
          </div>

          {/* Social login buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => login('google.user@gmail.com', 'supersecret', true)}
              className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card/50 py-2.5 text-sm font-semibold hover:bg-card transition-colors"
            >
              <Chrome className="h-4 w-4 text-red-500" /> Google
            </button>
            <button
              onClick={() => login('github.user@gmail.com', 'supersecret', true)}
              className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card/50 py-2.5 text-sm font-semibold hover:bg-card transition-colors"
            >
              <Github className="h-4 w-4" /> GitHub
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="font-semibold text-primary hover:underline">
            Sign up now
          </Link>
        </p>
      </div>

      {/* Right panel: graphic backdrop & testimonial */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-l border-border bg-[linear-gradient(135deg,rgba(99,102,241,0.12),rgba(16,185,129,0.08))] p-16 lg:flex">
        {/* Background mesh */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(40%_40%_at_50%_50%,hsl(var(--primary)/0.15),transparent)]"
        />

        <div className="relative space-y-4">
          <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            Calm execution planning
          </span>
          <h2 className="text-4xl font-semibold leading-tight tracking-tight text-foreground">
            Stop checking lists. Start executing.
          </h2>
        </div>

        {/* Mock visual screenshot container */}
        <div className="relative rounded-2xl border border-border/80 bg-card/80 p-5 shadow-sm backdrop-blur">
          <div className="flex items-center justify-between border-b border-border pb-3 mb-3">
            <div className="flex gap-1.5">
              <span className="h-3 w-3 rounded-full bg-red-500/40" />
              <span className="h-3 w-3 rounded-full bg-yellow-500/40" />
              <span className="h-3 w-3 rounded-full bg-green-500/40" />
            </div>
            <span className="text-2xs text-muted-foreground font-semibold">TaskSaathi</span>
          </div>
          <div className="space-y-2 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">Today&apos;s focus recommendation:</p>
            <div className="rounded-lg bg-background p-2.5 border border-border flex items-center justify-between">
              <div>
                <p className="font-semibold text-foreground">Revamp marketing website copy</p>
                <p className="text-2xs">Due tomorrow • 2 focus hours estimated</p>
              </div>
              <span className="rounded bg-destructive/10 text-destructive border border-destructive/20 px-1.5 py-0.5 text-2xs font-semibold">
                High Priority
              </span>
            </div>
          </div>
        </div>

        <blockquote className="relative border-l-2 border-primary pl-4 space-y-2">
          <p className="text-sm italic text-muted-foreground">
            &ldquo;TaskSaathi feels like a calm, capable planning partner. It keeps my priorities clear and helps me move from ideas to finished work without friction.&rdquo;
          </p>
          <cite className="block text-xs font-semibold text-foreground">&mdash; Lead Engineer, Vercel</cite>
        </blockquote>
      </div>
    </div>
  );
}
