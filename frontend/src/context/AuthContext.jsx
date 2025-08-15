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

  // Function to fetch user data from JWT token
  const fetchUserData = async (tokenValue) => {
    try {
      if (!tokenValue) return null;
      
      // Decode JWT token to get user ID
      const payload = JSON.parse(atob(tokenValue.split('.')[1]));
      const userId = payload.id;
      
      // Fetch user data from backend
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
    setToken(tokenValue);
    // Fetch user data immediately after login
    const userData = await fetchUserData(tokenValue);
    setUser(userData);
  };

  const logout = () => {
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
