import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const API_URL = '/api';

async function parseJsonOrThrow(res) {
  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  if (isJson) {
    const data = await res.json();
    return data;
  }

  const text = await res.text();
  const snippet = (text || '').slice(0, 300);
  throw new Error(
    `Server returned non-JSON response (status ${res.status}). ` +
    `This usually means the API server isn't reachable or proxy is misconfigured. ` +
    `Response starts with: ${JSON.stringify(snippet)}`
  );
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [mustChangePassword, setMustChangePassword] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_URL}/user`, {
          headers: { Authorization: `Bearer ${storedToken}` }
        });
        
        if (res.ok) {
          const data = await parseJsonOrThrow(res);
          setToken(storedToken);
          setUser(data);
          setMustChangePassword(data.mustChangePassword || false);
        } else {
          localStorage.removeItem('token');
          setToken(null);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        localStorage.removeItem('token');
        setToken(null);
      }
      
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    const data = await parseJsonOrThrow(res);
    
    if (!res.ok) {
      throw new Error(data.message || 'Login failed');
    }
    
    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data.user);
    setMustChangePassword(data.mustChangePassword || false);
    return data;
  };

  const register = async (userData) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    
    const data = await parseJsonOrThrow(res);
    
    if (!res.ok) {
      throw new Error(data.message || 'Registration failed');
    }
    
    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setMustChangePassword(false);
  };

  const onPasswordChanged = () => {
    setMustChangePassword(false);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading, mustChangePassword, onPasswordChanged }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
