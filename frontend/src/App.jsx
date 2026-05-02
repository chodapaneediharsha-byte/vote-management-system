import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuthStore } from './store/authStore.jsx';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import VotingBooth from './pages/VotingBooth';
import VotersControl from './pages/VotersControl';
import ElectionSetup from './pages/ElectionSetup';
import LandingPage from './pages/LandingPage';

function AnimatedRoutes() {
  const location = useLocation();
  const { user, isAuthenticated, isLoading, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-dark-950">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/dashboard" />} />

        {/* Private Routes */}
        <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/vote" element={isAuthenticated ? <VotingBooth /> : <Navigate to="/login" />} />
        
        {/* Admin Routes */}
        <Route path="/admin/voters" element={isAuthenticated && user?.role === 'Admin' ? <VotersControl /> : <Navigate to="/" />} />
        <Route path="/admin/elections" element={isAuthenticated && user?.role === 'Admin' ? <ElectionSetup /> : <Navigate to="/" />} />
        
        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="min-h-screen">
        <AnimatedRoutes />
      </div>
    </Router>
  );
}

export default App;
