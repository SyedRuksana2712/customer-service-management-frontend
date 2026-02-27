import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

function normaliseRole(role) {
  if (!role) return 'USER';
  return role.replace(/^ROLE_/i, '').toUpperCase();
}

// ── ROLE PERMISSIONS ─────────────────────────────────────────────────────────
// Defines exactly what each role can see and do
export const ROLE_PERMISSIONS = {
  ADMIN: {
    canViewCustomers: true,
    canEditCustomers: true,
    canViewVehicles: true,
    canEditVehicles: true,
    canDeleteVehicles: true,
    canViewJobCards: true,
    canCreateJobCards: true,
    canEditJobCards: true,
    canUpdateJobStatus: true,
    canViewTasks: true,
    canManageTasks: true,
    canViewReports: true,
    canViewDashboard: true,
    navItems: ['overview', 'customers', 'vehicles', 'jobcards', 'reports'],
  },
  SERVICE_ADVISOR: {
    canViewCustomers: true,
    canEditCustomers: true,
    canViewVehicles: true,
    canEditVehicles: true,
    canDeleteVehicles: false,
    canViewJobCards: true,
    canCreateJobCards: true,
    canEditJobCards: true,
    canUpdateJobStatus: true,
    canViewTasks: true,
    canManageTasks: true,
    canViewReports: true,
    canViewDashboard: true,
    navItems: ['overview', 'customers', 'vehicles', 'jobcards', 'reports'],
  },
  MECHANIC: {
    canViewCustomers: true,
    canEditCustomers: false,
    canViewVehicles: true,
    canEditVehicles: false,
    canDeleteVehicles: false,
    canViewJobCards: true,
    canCreateJobCards: false,
    canEditJobCards: false,
    canUpdateJobStatus: true,  // mechanic can update status
    canViewTasks: true,
    canManageTasks: true,      // mechanic can update task status
    canViewReports: false,     // NO reports access
    canViewDashboard: true,
    navItems: ['overview', 'customers', 'vehicles', 'jobcards'],  // no reports
  },
  CASHIER: {
    canViewCustomers: true,
    canEditCustomers: false,
    canViewVehicles: true,
    canEditVehicles: false,
    canDeleteVehicles: false,
    canViewJobCards: true,
    canCreateJobCards: false,
    canEditJobCards: false,
    canUpdateJobStatus: false,
    canViewTasks: true,
    canManageTasks: false,
    canViewReports: true,      // cashier can see reports for billing
    canViewDashboard: true,
    navItems: ['overview', 'customers', 'vehicles', 'jobcards', 'reports'],
  },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const email = localStorage.getItem('email');
    const role = localStorage.getItem('role');
    if (token) setUser({ token, email: email || '', role: normaliseRole(role) });
    setLoading(false);
  }, []);

  const loginUser = (data) => {
    const token = data.token || data.accessToken || data.jwt || '';
    const email = data.email || data.username || data.userEmail || '';
    const rawRole = data.role || data.userRole || data.authorities?.[0]?.authority || data.authorities?.[0] || 'SERVICE_ADVISOR';
    const role = normaliseRole(rawRole);
    localStorage.setItem('token', token);
    localStorage.setItem('email', email);
    localStorage.setItem('role', role);
    setUser({ token, email, role });
  };

  const logoutUser = () => {
    localStorage.clear();
    setUser(null);
  };

  const hasRole = (...roles) => {
    if (!user) return false;
    if (roles.length === 0) return true;
    return roles.some(r => normaliseRole(r) === user.role);
  };

  // Get permission for current user
  const can = (permission) => {
    const perms = ROLE_PERMISSIONS[user?.role];
    if (!perms) return false;
    return perms[permission] === true;
  };

  // Check if nav item is visible for current role
  const canSeeNav = (item) => {
    const perms = ROLE_PERMISSIONS[user?.role];
    if (!perms) return false;
    return perms.navItems.includes(item);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginUser, logoutUser, hasRole, can, canSeeNav }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
