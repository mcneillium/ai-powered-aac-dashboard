import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeModeProvider } from './contexts/ThemeContext';
import PrivateRoute from './PrivateRoute';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import PageSkeleton from './components/PageSkeleton';

import Login from './pages/Login';
import Logs from './pages/Logs';
import { supportEnabled } from './firebaseConfig';

const Support = lazy(() => import('./pages/Support'));

function ProtectedPage({ children, requiredRole }) {
  return (
    <PrivateRoute requiredRole={requiredRole}>
      <Layout>
        <ErrorBoundary>
          <Suspense fallback={<PageSkeleton />}>
            {children}
          </Suspense>
        </ErrorBoundary>
      </Layout>
    </PrivateRoute>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeModeProvider>
        <AuthProvider>
          <Router>
            <Toaster position="top-right" />
            <Routes>
              {/* Public */}
              <Route path="/" element={<Login />} />
              <Route path="/login" element={<Login />} />
              <Route path="/logs" element={<ProtectedPage><Logs /></ProtectedPage>} />
              {supportEnabled && <Route path="/support" element={<ProtectedPage><Support /></ProtectedPage>} />}
              <Route path="*" element={<Navigate to="/logs" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </ThemeModeProvider>
    </ErrorBoundary>
  );
}

export default App;
