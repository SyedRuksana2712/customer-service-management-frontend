import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/auth/ResetPasswordPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import CustomersPage from './pages/customers/CustomersPage.jsx';
import VehiclesPage from './pages/vehicles/VehiclesPage.jsx';
import JobCardsPage from './pages/jobcards/JobCardsPage.jsx';
import JobCardDetailPage from './pages/jobcards/JobCardDetailPage.jsx';
import ReportsPage from './pages/reports/ReportsPage.jsx';
import SettingsPage from './pages/settings/SettingsPage.jsx';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh'}}><div className="spinner" style={{width:40,height:40}} /></div>;
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#202124', color: '#ffffff', fontSize: 13, fontFamily: "'Plus Jakarta Sans', sans-serif" },
            success: { iconTheme: { primary: '#1e8e3e', secondary: '#ffffff' } },
            error:   { iconTheme: { primary: '#d93025', secondary: '#ffffff' } },
            duration: 3500,
          }}
        />
        <Routes>
          <Route path="/login"          element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register"       element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password"  element={<ResetPasswordPage />} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index                element={<Dashboard />} />
            <Route path="customers"     element={<CustomersPage />} />
            <Route path="vehicles"      element={<VehiclesPage />} />
            <Route path="jobcards"      element={<JobCardsPage />} />
            <Route path="jobcards/:id"  element={<JobCardDetailPage />} />
            <Route path="reports"       element={<ReportsPage />} />
            <Route path="settings"      element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
