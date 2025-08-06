import { useState, useEffect } from 'react';

interface AuthUser {
  username: string;
  branchId: string;
  role: string;
  displayName: string;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // For display page, we want fresh login each time - no persistence
    // Check if this is the display page
    const isDisplayPage = window.location.pathname === '/display';
    
    if (!isDisplayPage) {
      // Only restore saved user for admin pages
      const savedUser = localStorage.getItem('hyundai_auth_user');
      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          setUser(parsedUser);
        } catch (error) {
          console.error('Error parsing saved user:', error);
          localStorage.removeItem('hyundai_auth_user');
        }
      }
    } else {
      // Clear any existing auth for display page to force fresh login
      localStorage.removeItem('hyundai_auth_user');
      setUser(null);
    }
    
    setIsLoading(false);
  }, []);

  const login = (userData: AuthUser) => {
    console.log('🔐 Auth hook login called with:', userData);
    setUser(userData);
    
    // Only save to localStorage for admin pages, not display page
    const isDisplayPage = window.location.pathname === '/display';
    if (!isDisplayPage) {
      localStorage.setItem('hyundai_auth_user', JSON.stringify(userData));
      console.log('🔐 User set and saved to localStorage for admin');
    } else {
      console.log('🔐 User set for display page (no persistence)');
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('hyundai_auth_user');
  };

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout
  };
}