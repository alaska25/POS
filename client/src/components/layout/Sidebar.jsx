import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Users, FileText, Settings, ShieldAlert } from 'lucide-react';

export default function Sidebar() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const menuItems = [
    { name: t('dashboard', 'Dashboard'), icon: <LayoutDashboard size={20}/>, path: '/dashboard' },
    { name: t('customers', 'Customers'), icon: <Users size={20}/>, path: '/customers' },
    { name: t('invoices', 'Invoices'), icon: <FileText size={20}/>, path: '/invoices' },
  ];

  // Only add Admin links if user is an admin
  if (user?.role === 'admin') {
    menuItems.push({ 
      name: t('admin_panel', 'Admin Panel'), 
      icon: <ShieldAlert size={20} className="text-red-500" />, 
      path: '/admin' 
    });
  }

  return (
    <aside className="w-64 min-h-screen bg-white dark:bg-gray-900 border-r dark:border-gray-800 p-4 transition-colors">
      <div className="space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all
              ${isActive 
                ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' 
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'}
            `}
          >
            {item.icon}
            {item.name}
          </NavLink>
        ))}
      </div>
    </aside>
  );
}
