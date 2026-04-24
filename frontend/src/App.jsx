import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/useAuthHook';

import Login from './pages/Login';
import CoordinatorDashboard from './pages/coordinator/Dashboard';
import ScanVoucher from './pages/public/ScanVoucher';
import ViewBill from './pages/public/ViewBill';
import DashboardLayout from './layouts/DashboardLayout';
import ReportsDashboard from './pages/reports/ReportsDashboard'; // Import Reports
import MenuDashboard from './pages/manager/MenuDashboard';

import RegisterAdmin from './pages/public/RegisterAdmin';
import AdminDashboard from './pages/admin/AdminDashboard';

const ProtectedRoute = ({ children, roleRequired }) => {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/login" />;
  if (roleRequired && user.role !== roleRequired) {
    return <Navigate to="/" />; // fallback
  }
  return <DashboardLayout>{children}</DashboardLayout>;
};

function App() {
  const { user } = useAuth();

  const getDashboardRoute = () => {
    if (!user) return "/scan";
    if (user.role === 'ADMIN') return "/dashboard/admin";
    return "/dashboard";
  };

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={getDashboardRoute()} /> : <Login />} />
      <Route path="/register-admin" element={user ? <Navigate to={getDashboardRoute()} /> : <RegisterAdmin />} />
      <Route path="/scan" element={<ScanVoucher />} />
      <Route path="/bill/:transactionId" element={<ViewBill />} />
      
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <CoordinatorDashboard />
        </ProtectedRoute>
      } />

      <Route path="/dashboard/reports" element={
        <ProtectedRoute>
          <ReportsDashboard />
        </ProtectedRoute>
      } />

      <Route path="/dashboard/menu" element={
        <ProtectedRoute roleRequired="CANTEEN_MANAGER">
          <MenuDashboard />
        </ProtectedRoute>
      } />

      <Route path="/dashboard/admin" element={
        <ProtectedRoute roleRequired="ADMIN">
          <AdminDashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/" element={<Navigate to={getDashboardRoute()} />} />
    </Routes>
  );
}

export default App;
