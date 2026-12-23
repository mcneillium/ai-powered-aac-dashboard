import React from 'react';
import { Box, Typography } from '@mui/material';

export default function AccountHelp() {
  return (
    <Box component="footer" sx={{
      mt: 2, color: 'text.secondary', fontSize: 15,
      '& summary': { color: 'primary.main', py: 1.5, lineHeight: '22px', cursor: 'pointer', fontWeight: 600 },
      '& details': { borderTop: 1, borderColor: 'divider' },
      '& p': { mb: 2 },
    }}>
      <details>
        <summary>Privacy on this dashboard</summary>
        <Typography variant="body2">
          Voice uses Google Firebase to sign you in and show activity from your own account.
          The dashboard shows event names and times. It does not display your conversations.
          On a shared device, sign out when you finish. Keep any downloaded activity files private.
        </Typography>
      </details>
      <details>
        <summary>How to delete your account</summary>
        <Typography variant="body2">
          In the Voice app with accounts enabled, sign in and open Me or Profile.
          Choose Delete account and review what will be removed before you confirm.
          This can erase words and photos on that device. Save any boards you need first.
          Clearing local messages alone leaves the account in place.
        </Typography>
      </details>
      {process.env.REACT_APP_POLICY_PUBLISHED === 'true' && (
        <Typography variant="body2">
          <a href="/privacy.html">Privacy policy</a> · <a href="/delete-account.html">Request account deletion</a>
        </Typography>
      )}
    </Box>
  );
}
