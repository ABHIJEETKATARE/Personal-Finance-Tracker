import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(sessionStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      const stored = sessionStorage.getItem('user');
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {
          logout();
        }
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const response = await api.post('/api/auth/login', { email, password });
    const data = response.data;
    setToken(data.token);
    setUser({ fullName: data.fullName, email: data.email, currency: data.currency });
    sessionStorage.setItem('token', data.token);
    sessionStorage.setItem('user', JSON.stringify({ fullName: data.fullName, email: data.email, currency: data.currency }));
    return data;
  };

  const register = async (fullName, email, password) => {
    const response = await api.post('/api/auth/register', { fullName, email, password });
    const data = response.data;
    setToken(data.token);
    setUser({ fullName: data.fullName, email: data.email, currency: data.currency });
    sessionStorage.setItem('token', data.token);
    sessionStorage.setItem('user', JSON.stringify({ fullName: data.fullName, email: data.email, currency: data.currency }));
    return data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    window.location.href = '/';
  };

  const updateProfile = async (profileData) => {
    const response = await api.put('/api/users/profile', profileData);
    const data = response.data;
    
    // API returns AuthResponse with new user info
    setUser({ fullName: data.fullName, email: data.email, currency: data.currency });
    sessionStorage.setItem('user', JSON.stringify({ fullName: data.fullName, email: data.email, currency: data.currency }));
    
    // If a new token is sent back (though we set it to null in backend if not changing), we'd update it.
    // For now we assume token remains the same.
    return data;
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ user, token, loading, isAuthenticated, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
