import React from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon, Languages, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { i18n, t } = useTranslation();
  const { isDark, toggleTheme } = useTheme();
  const { logout, user } = useAuth();

  const toggleLang = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'ja' : 'en');
  };

  return (
    <nav className="h-16 flex items-center justify-between px-6 bg-white dark:bg-gray-900 border-b dark:border-gray-800 shadow-sm transition-colors">
      <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
        <span className="lg-brand-name">FlowPOS</span>
      </div>

      <div className="flex items-center gap-6">
        {/* Language Toggle */}
        <button onClick={toggleLang} className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-300">
          <Languages size={18} />
          {i18n.language === 'en' ? '日本語' : 'English'}
        </button>

        {/* Dark Mode Toggle */}
        <button onClick={toggleTheme} className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-yellow-400">
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* User Info & Logout */}
        <div className="flex items-center gap-4 border-l pl-6 dark:border-gray-700">
          <span className="text-sm font-medium dark:text-white">{user?.name}</span>
          <button onClick={logout} className="text-red-500 hover:text-red-600">
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
