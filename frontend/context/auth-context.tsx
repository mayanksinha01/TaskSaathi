'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export interface UserSession {
  name: string;
  email: string;
  avatarUrl: string;
}

interface AuthContextType {
  user: UserSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<boolean>;
  signup: (fullName: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const router = useRouter();

  React.useEffect(() => {
    try {
      const savedUser = localStorage.getItem('tasksaathi_auth_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (err) {
      console.error('Failed to load saved user session', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string, rememberMe: boolean = false) => {
    setIsLoading(true);
    try {
      // Simulate API network latency
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Quick credential validation (mock)
      if (email.trim() && password.length >= 6) {
        const loggedUser: UserSession = {
          name: email.split('@')[0] || 'TaskSaathi User',
          email,
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
        };

        setUser(loggedUser);
        if (rememberMe) {
          localStorage.setItem('tasksaathi_auth_user', JSON.stringify(loggedUser));
        } else {
          sessionStorage.setItem('tasksaathi_auth_user', JSON.stringify(loggedUser));
          localStorage.setItem('tasksaathi_auth_user', JSON.stringify(loggedUser)); // fallback for simplicity
        }

        toast.success('Successfully logged in!');
        router.replace('/home');
        return true;
      } else {
        toast.error('Invalid credentials. Password must be at least 6 characters.');
        return false;
      }
    } catch (err) {
      toast.error('Login failed. Please try again.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (fullName: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));

      if (fullName.trim() && email.trim() && password.length >= 6) {
        const newUser: UserSession = {
          name: fullName,
          email,
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
        };

        setUser(newUser);
        localStorage.setItem('tasksaathi_auth_user', JSON.stringify(newUser));

        toast.success('Account created successfully!');
        router.replace('/home');
        return true;
      } else {
        toast.error('Please enter all required fields with a valid password.');
        return false;
      }
    } catch (err) {
      toast.error('Signup failed.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('tasksaathi_auth_user');
    sessionStorage.removeItem('tasksaathi_auth_user');
    toast.info('Logged out.');
    router.replace('/');
  };

  const value = React.useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      signup,
      logout,
    }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
