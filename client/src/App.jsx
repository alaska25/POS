import React from 'react';
import { Router, Routes, Route, Navigate } from 'react-router-dom';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {UserProvider} from "./UserContext";
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext'; // For Dark Mode
import Layout        from './components/layout/Layout';
import Login         from './pages/Login';
import Register      from './pages/Register';
import './i18n'; // For Japanese Translation
import Dashboard     from './pages/Dashboard';
import Customers     from './pages/Customers';
import CustomerDetail from './pages/CustomerDetail';
import Services      from './pages/Services';
import Jobs          from './pages/Jobs';
import JobDetail     from './pages/JobDetail';
import NewJob        from './pages/NewJob';
import Invoices      from './pages/Invoices';
import InvoiceDetail from './pages/InvoiceDetail';
import Reports       from './pages/Reports';
import Users         from './pages/Users';
import AdminRoute from './components/auth/AdminRoute';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AdminLayout from './components/layout/AdminLayout';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30000 } },
});

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/register" replace />;
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider>  {/* ← move ThemeProvider here, wrapping everything */}
          <BrowserRouter future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
            <Routes>
              {/* Public auth routes */}
              <Route path="/login"    element={<Login />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/password-reset/:resetToken" element={<ResetPassword />} />
              <Route path="/register" element={<Register />} />

              {/* Admin routes */}
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="users" element={<UserManagement />} />
                </Route>
              </Route>

              {/* Protected app routes */}
              <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
                <Route index                element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard"     element={<Dashboard />} />
                <Route path="customers"     element={<Customers />} />
                <Route path="customers/:id" element={<CustomerDetail />} />
                <Route path="services"      element={<Services />} />
                <Route path="jobs"          element={<Jobs />} />
                <Route path="jobs/new"      element={<NewJob />} />
                <Route path="jobs/:id"      element={<JobDetail />} />
                <Route path="invoices"      element={<Invoices />} />
                <Route path="invoices/:id"  element={<InvoiceDetail />} />
                <Route path="reports"       element={<Reports />} />
                <Route path="users"         element={<Users />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
