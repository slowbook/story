import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch user data using the current auth token
  const fetchUserData = async (tokenValue) => {
    try {
      if (!tokenValue) return null;
      const response = await authAPI.getUserProfile();
      return response.user;
    } catch (error) {
      console.error('Error fetching user data:', error);
      return null;
    }
  };

  // Function to initialize user data when token exists
  const initializeUser = async () => {
    if (token) {
      const userData = await fetchUserData(token);
      setUser(userData);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      initializeUser();
    } else {
      localStorage.removeItem('token');
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const login = async (tokenValue) => {
    // Persist token immediately so API calls include it
    localStorage.setItem('token', tokenValue);
    setToken(tokenValue);
    const userData = await fetchUserData(tokenValue);
    setUser(userData);
    setLoading(false);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const value = {
    token,
    user,
    loading,
    login,
    logout,
    setUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
