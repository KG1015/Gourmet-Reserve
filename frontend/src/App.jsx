import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Auth from './pages/Auth';
import CustomerDashboard from './pages/CustomerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { Loader2 } from 'lucide-react';

// Protected Route Wrapper for checking role-based access
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        gap: '20px',
        backgroundColor: '#070708'
      }}>
        <Loader2 className="animate-spin" style={{ color: '#d4af37', width: '50px', height: '50px' }} />
        <p style={{ color: '#d4af37', fontFamily: 'Outfit', letterSpacing: '2px', textTransform: 'uppercase' }}>
          Gourmet Reserve
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If authenticated but wrong role, redirect to appropriate home
    return <Navigate to={user.role === 'admin' ? '/admin' : '/customer'} replace />;
  }

  return children;
};

// Root Router mapping
function App() {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        gap: '20px',
        backgroundColor: '#070708'
      }}>
        <Loader2 className="animate-spin" style={{ color: '#d4af37', width: '50px', height: '50px' }} />
        <p style={{ color: '#d4af37', fontFamily: 'Outfit', letterSpacing: '2px', textTransform: 'uppercase' }}>
          Gourmet Reserve
        </p>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Auth page */}
        <Route 
          path="/login" 
          element={
            isAuthenticated ? (
              <Navigate to={user.role === 'admin' ? '/admin' : '/customer'} replace />
            ) : (
              <Auth />
            )
          } 
        />

        {/* Customer Route */}
        <Route 
          path="/customer" 
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CustomerDashboard />
            </ProtectedRoute>
          } 
        />

        {/* Admin Route */}
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />

        {/* Fallback route */}
        <Route 
          path="*" 
          element={
            isAuthenticated ? (
              <Navigate to={user.role === 'admin' ? '/admin' : '/customer'} replace />
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;
