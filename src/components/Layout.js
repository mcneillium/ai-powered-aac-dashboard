import AccountHelp from './AccountHelp';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Box, Button, Container, Typography } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { useThemeMode } from '../contexts/ThemeContext';
import { supportEnabled } from '../firebaseConfig';

export default function Layout({ children }) {
  const { currentUser, signOut } = useAuth();
  const { mode, toggleTheme } = useThemeMode();
  const [error, setError] = useState(false);

  return (
    <Container maxWidth="md" sx={{ pb: 6, overflowWrap: 'anywhere' }}>
      <Box component="header" sx={{
        display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap',
        borderBottom: 1, borderColor: 'divider', py: 2, mb: 4,
      }}>
        <Typography variant="h5" component="span" fontWeight={700} color="primary">Voice</Typography>
        <Typography sx={{ flex: '1 1 180px', mx: 1 }}>{currentUser.email}</Typography>
        <Box component="nav" sx={{ display: 'flex', flexWrap: 'wrap', '& a, & button': { minHeight: 44 } }}>
          {supportEnabled && <>
            <Button component={Link} to="/logs">Activity</Button>
            <Button component={Link} to="/support">Board support</Button>
          </>}
          <Button onClick={toggleTheme}>{mode === 'dark' ? 'Light mode' : 'Dark mode'}</Button>
          <Button onClick={() => signOut().catch(() => setError(true))}>Sign out</Button>
        </Box>
      </Box>
      {error && <Alert severity="error">You are still signed in. Try signing out again.</Alert>}
      <Box component="main">{children}</Box>
      <AccountHelp />
    </Container>
  );
}
