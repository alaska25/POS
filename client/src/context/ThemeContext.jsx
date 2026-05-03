import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(localStorage.getItem('theme') === 'dark');

  useEffect(() => {
  const root = window.document.documentElement;
  if (isDark) {
    root.classList.remove('light');
  } else {
    root.classList.add('light');   // ← your CSS uses .light, not .dark
  }
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
}, [isDark]);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme: () => setIsDark(!isDark) }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
