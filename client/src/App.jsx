import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';

import Layout      from './components/layout/Layout';
import Login       from './pages/Login';
import Dashboard   from './pages/Dashboard';
import Customers   from './pages/Customers';
import CustomerDetail from './pages/CustomerDetail';
import Services    from './pages/Services';
import Jobs        from './pages/Jobs';
import JobDetail   from './pages/JobDetail';
import NewJob      from './pages/NewJob';
import Invoices    from './pages/Invoices';
import InvoiceDetail from './pages/InvoiceDetail';
import Reports     from './pages/Reports';
import Users       from './pages/Users';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30000 } },
});

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard"        element={<Dashboard />} />
              <Route path="customers"        element={<Customers />} />
              <Route path="customers/:id"    element={<CustomerDetail />} />
              <Route path="services"         element={<Services />} />
              <Route path="jobs"             element={<Jobs />} />
              <Route path="jobs/new"         element={<NewJob />} />
              <Route path="jobs/:id"         element={<JobDetail />} />
              <Route path="invoices"         element={<Invoices />} />
              <Route path="invoices/:id"     element={<InvoiceDetail />} />
              <Route path="reports"          element={<Reports />} />
              <Route path="users"            element={<Users />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}