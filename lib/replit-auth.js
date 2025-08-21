// Replit Auth utility functions
export class ReplitAuth {
  constructor() {
    this.baseUrl = process.env.REPLIT_DB_URL || '';
    this.isAuthenticated = false;
    this.user = null;
  }

  // Initialize auth by checking session
  async init() {
    try {
      const response = await fetch('/api/auth/user');
      if (response.ok) {
        const userData = await response.json();
        this.user = userData;
        this.isAuthenticated = true;
      }
    } catch (error) {
      console.log('Not authenticated');
      this.isAuthenticated = false;
    }
    return this.isAuthenticated;
  }

  // Login function
  async login() {
    window.location.href = '/api/auth/login';
  }

  // Logout function
  async logout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      this.user = null;
      this.isAuthenticated = false;
      window.location.reload();
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  // Get current user
  getUser() {
    return this.user;
  }

  // Check if authenticated
  isAuth() {
    return this.isAuthenticated;
  }

  // Get user avatar URL
  getUserAvatar() {
    return this.user ? `https://replit.com/@${this.user.name}/avatar` : null;
  }
}

// Create singleton instance
export const replitAuth = new ReplitAuth();

// React hook for auth state
import { useState, useEffect } from 'react';

export function useReplitAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const authenticated = await replitAuth.init();
      setIsAuthenticated(authenticated);
      setUser(replitAuth.getUser());
      setLoading(false);
    };

    initAuth();
  }, []);

  return {
    isAuthenticated,
    user,
    loading,
    login: replitAuth.login.bind(replitAuth),
    logout: replitAuth.logout.bind(replitAuth),
  };
}