import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (userData: Omit<User, 'id'> & { password: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Try to restore user from localStorage first (immediate)
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        console.log('AuthContext: User restored from localStorage:', parsedUser.email);
      } catch (err) {
        console.error('AuthContext: Failed to parse stored user');
        localStorage.removeItem('user');
      }
    }

    // Then verify session with backend (validation)
    const fetchMe = async () => {
      try {
        console.log('AuthContext: Verifying session with backend...');
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        console.log('AuthContext: /me response status:', res.status);
        
        if (!res.ok) {
          console.log('AuthContext: Session invalid, clearing stored user');
          localStorage.removeItem('user');
          setUser(null);
          setLoading(false);
          return;
        }
        
        const data = await res.json();
        console.log('AuthContext: Session valid, user:', data.user?.email);
        
        if (data?.user) {
          setUser(data.user as User);
          localStorage.setItem('user', JSON.stringify(data.user));
          console.log('AuthContext: User verified and updated');
        }
        setLoading(false);
      } catch (err) {
        console.error('AuthContext: Error verifying session:', err);
        // Keep localStorage user if API fails (offline tolerance)
        setLoading(false);
      }
    };
    fetchMe();
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json();
        return { success: false, error: data.error || 'Invalid credentials' };
      }
      
      const data = await res.json();
      if (data?.user) {
        setUser(data.user as User);
        // Store user in localStorage as backup for session persistence
        localStorage.setItem('user', JSON.stringify(data.user));
        console.log('Login successful, user stored');
        return { success: true };
      }
      return { success: false, error: 'Login failed' };
    } catch (err) {
      return { success: false, error: 'Network error. Please check if the server is running.' };
    }
  };

  const register = async (
    userData: Omit<User, 'id'> & { password: string }
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(userData),
      });
      
      if (!res.ok) {
        const data = await res.json();
        return { success: false, error: data.error || 'Registration failed' };
      }
      
      const data = await res.json();
      if (data?.user) {
        setUser(data.user as User);
        // Store user in localStorage as backup for session persistence
        localStorage.setItem('user', JSON.stringify(data.user));
        console.log('Registration successful, user stored');
        return { success: true };
      }
      return { success: false, error: 'Registration failed' };
    } catch (err) {
      return { success: false, error: 'Network error. Please check if the server is running.' };
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch (err) {
      // ignore
    }
    setUser(null);
    // Clear local storage
    localStorage.clear();
    sessionStorage.clear();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
