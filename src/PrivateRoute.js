import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { Box, CircularProgress } from '@mui/material';

export default function PrivateRoute({ children, requiredRole }) {
  const { currentUser, authReady } = useAuth();

  if (!authReady) {
    return (
      <Box sx={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole) return <Navigate to="/logs" replace />;
  return <React.Fragment key={currentUser.uid}>{children}</React.Fragment>;
}
