import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';

// Auth pages
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';

// Employee pages
import EmployeeDashboard from './pages/employee/Dashboard.jsx';
import AttendancePage from './pages/employee/AttendancePage.jsx';
import MyLeavesPage from './pages/employee/MyLeavesPage.jsx';
import ProfilePage from './pages/employee/ProfilePage.jsx';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminEmployees from './pages/admin/EmployeesPage.jsx';
import AdminAttendance from './pages/admin/AttendancePage.jsx';
import AdminLeaves from './pages/admin/LeavesPage.jsx';

// Super Admin pages
import SuperDashboard from './pages/superadmin/Dashboard.jsx';
import SuperEmployees from './pages/superadmin/EmployeesPage.jsx';
import SuperLeaves from './pages/superadmin/LeavesPage.jsx';
import SuperAttendance from './pages/superadmin/AttendancePage.jsx';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner spinner-primary spinner-lg" />
        <p>Loading HRMS...</p>
      </div>
    );
  }

  // Redirect from root to proper dashboard
  const getDefaultPath = () => {
    if (!user) return '/login';
    if (user.role === 'superadmin') return '/super/dashboard';
    if (user.role === 'admin') return '/admin/dashboard';
    return '/dashboard';
  };

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={!user ? <LoginPage /> : <Navigate to={getDefaultPath()} />} />
      <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to={getDefaultPath()} />} />

      {/* Employee */}
      <Route element={<ProtectedRoute allowedRoles={['employee']} />}>
        <Route path="/dashboard" element={<EmployeeDashboard />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/leaves" element={<MyLeavesPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      {/* Admin */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/employees" element={<AdminEmployees />} />
        <Route path="/admin/attendance" element={<AdminAttendance />} />
        <Route path="/admin/leaves" element={<AdminLeaves />} />
        <Route path="/admin/profile" element={<ProfilePage />} />
      </Route>

      {/* Super Admin */}
      <Route element={<ProtectedRoute allowedRoles={['superadmin']} />}>
        <Route path="/super/dashboard" element={<SuperDashboard />} />
        <Route path="/super/employees" element={<SuperEmployees />} />
        <Route path="/super/leaves" element={<SuperLeaves />} />
        <Route path="/super/attendance" element={<SuperAttendance />} />
        <Route path="/super/profile" element={<ProfilePage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to={getDefaultPath()} replace />} />
    </Routes>
  );
}

export default App;
