import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { useAuth } from '../hooks/useAuth';

// Pages publiques
import Home from '../pages/public/Home';
import Login from '../pages/public/Login';
import Register from '../pages/public/Register';

// Pages client
import ClientDashboard from '../pages/client/ClientDashboard';
import NewDemand from '../pages/client/NewDemand';
import MyDemands from '../pages/client/MyDemands';
import DemandDetail from '../pages/client/DemandDetail';
import Profile from '../pages/client/Profile';

// Pages agent
import AgentDashboard from '../pages/agent/AgentDashboard';
import DemandsList from '../pages/agent/DemandsList';
import DemandReview from '../pages/agent/DemandReview';
import Reports from '../pages/agent/Reports';
import Settings from '../pages/agent/Settings';
import RulesManagement from '../pages/agent/RulesManagement';

const AppRoutes = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      {/* Routes publiques */}
      <Route 
        path="/" 
        element={
          isAuthenticated 
            ? <Navigate to={user?.role === 'CLIENT' ? '/client/dashboard' : '/agent/dashboard'} replace />
            : <Home />
        } 
      />
      <Route 
        path="/login" 
        element={
          isAuthenticated 
            ? <Navigate to={user?.role === 'CLIENT' ? '/client/dashboard' : '/agent/dashboard'} replace />
            : <Login />
        } 
      />
      <Route 
        path="/register" 
        element={
          isAuthenticated 
            ? <Navigate to={user?.role === 'CLIENT' ? '/client/dashboard' : '/agent/dashboard'} replace />
            : <Register />
        } 
      />

      {/* Routes CLIENT */}
      <Route
        path="/client/dashboard"
        element={
          <ProtectedRoute requiredRole="CLIENT">
            <ClientDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/client/demands/new"
        element={
          <ProtectedRoute requiredRole="CLIENT">
            <NewDemand />
          </ProtectedRoute>
        }
      />
      <Route
        path="/client/demands"
        element={
          <ProtectedRoute requiredRole="CLIENT">
            <MyDemands />
          </ProtectedRoute>
        }
      />
      <Route
        path="/client/demands/:id"
        element={
          <ProtectedRoute requiredRole="CLIENT">
            <DemandDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/client/profile"
        element={
          <ProtectedRoute requiredRole="CLIENT">
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* Routes AGENT */}
      <Route
        path="/agent/dashboard"
        element={
          <ProtectedRoute requiredRole="AGENT">
            <AgentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agent/demands"
        element={
          <ProtectedRoute requiredRole="AGENT">
            <DemandsList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agent/demands/:id"
        element={
          <ProtectedRoute requiredRole="AGENT">
            <DemandReview />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agent/reports"
        element={
          <ProtectedRoute requiredRole="AGENT">
            <Reports />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agent/rules"
        element={
          <ProtectedRoute requiredRole="AGENT">
            <RulesManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agent/settings"
        element={
          <ProtectedRoute requiredRole="AGENT">
            <Settings />
          </ProtectedRoute>
        }
      />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;