import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import UserContext from '../UserContext';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);


 const login = async (formData) => {
  const res = await axios.post('http://localhost:5000/api/auth/login', formData);
  localStorage.setItem('token', res.data.token);
  axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
  setUser(res.data.user); 
  return res.data;
};

const register = async (formData) => {
  const res = await axios.post('http://localhost:5000/api/auth/register', formData);
  localStorage.setItem('token', res.data.token);
  axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
  setUser(res.data.user); 
  return res.data;
};

// On reload — fix this to match getMe's new response shape
useEffect(() => {
  const loadUser = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        const res = await axios.get('http://localhost:5000/api/auth/me');
        setUser(res.data.data); 
      } catch (err) {
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
      }
    }
    setLoading(false);
  };
  loadUser();
}, []);

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, isAdmin: user?.role === 'admin'  }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
