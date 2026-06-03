import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  // Check if user is already logged in on application mount
  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      setUser(JSON.parse(userInfo));
    }
    setLoading(false);
  }, []);

  // Fetch today's check-in state for employee if logged in
  const fetchTodayAttendance = async () => {
    if (!user || user.role !== 'employee') return;
    try {
      const { data } = await api.get('/attendance/today');
      setTodayAttendance(data.attendance);
    } catch (error) {
      console.error('Error fetching today\'s attendance status:', error);
    }
  };

  useEffect(() => {
    if (user && user.role === 'employee') {
      fetchTodayAttendance();
    } else {
      setTodayAttendance(null);
    }
  }, [user]);

  // Apply theme class to body
  useEffect(() => {
    const root = window.document.body;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Login handler
  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setUser(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Invalid email or password',
      };
    }
  };

  // Register handler (Admin adding or public registering)
  const register = async (userData) => {
    try {
      const { data } = await api.post('/auth/register', userData);
      // We don't automatically sign in on admin actions
      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
      };
    }
  };

  // Logout handler
  const logout = () => {
    setUser(null);
    setTodayAttendance(null);
    localStorage.removeItem('userInfo');
  };

  // Toggle Dark/Light Mode
  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        todayAttendance,
        theme,
        login,
        register,
        logout,
        fetchTodayAttendance,
        toggleTheme,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
