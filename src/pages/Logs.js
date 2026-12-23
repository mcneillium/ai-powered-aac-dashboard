import React, { useEffect, useState } from 'react';
import { Alert, Box, Button, Paper, Typography } from '@mui/material';
import { onValue, ref } from 'firebase/database';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebaseConfig';
import { subscribeRecentLogs } from '../utils/userLogs';
import { LOG_ACTIONS } from '../shared/schema';

// Never display free-form action strings, even from legacy clients.
// Only these labels and a validated timestamp may reach the CSV.
const labels = new Map([
  [LOG_ACTIONS.USER_LOGGED_IN, 'Signed in'],
  [LOG_ACTIONS.LOGIN_ERROR, 'Sign-in problem'],
  [LOG_ACTIONS.LOGS_SYNCED, 'Activity synced'],
]);

export function activityRows(logs) {
  return logs.filter(({ timestamp }) => Number.isSafeInteger(timestamp)
    && timestamp > 0 && timestamp <= 8640000000000000)
    .map(({ id, timestamp, action }) => ({
      id, time: new Date(timestamp).toISOString(), label: labels.get(action) || 'App event',
    }));
}

function download(rows) {
  const csv = ['Time (UTC),Activity', ...rows.map(row => [row.time, row.label].join(','))].join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'voice-activity.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Logs() {
  const { currentUser: { uid } } = useAuth();
  const [rows, setRows] = useState([]);
  const [state, setState] = useState('loading');
  const [retry, setRetry] = useState(0);
  const [limit, setLimit] = useState(20);

  useEffect(() => {
    let stop;
    let active = true;
    let generation = 0;
    const disconnect = onValue(ref(db, '.info/connected'), snap => {
      if (!active) return;
      const connection = ++generation;
      stop?.();
      stop = undefined;
      setRows([]);
      setLimit(20);
      if (!snap.val()) {
        setState('offline');
        return;
      }
      setState('loading');
      stop = subscribeRecentLogs([uid], logs => {
        if (!active || connection !== generation) return;
        setRows(activityRows(logs));
        setState('ready');
      }, { perUser: 200, total: 200, onError: () => {
        if (!active || connection !== generation) return;
        setRows([]);
        generation++;
        setState('denied');
      } });
    });
    return () => { active = false; stop?.(); disconnect(); };
  }, [uid, retry]);

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>My app activity</Typography>
      <Typography color="text.secondary">
        Up to 200 recent events for your account. Messages and words are excluded.
        Gaps can happen while offline and do not indicate how someone is doing.
      </Typography>
      <Box role="status" sx={{ my: 2 }}>
        {state === 'loading' && 'Loading activity…'}
        {state === 'offline' && 'Waiting for a connection. Activity will refresh automatically.'}
        {state === 'denied' && <Alert severity="error">Cannot read your activity. Check account access.</Alert>}
        {state === 'ready' && (rows.length ? 'Showing ' + Math.min(limit, rows.length) + ' of ' + rows.length : 'No events available.')}
      </Box>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
        <Button variant="contained" disabled={!rows.length} onClick={() => download(rows)}>Download all listed events (CSV)</Button>
        <Button variant="outlined" onClick={() => setRetry(n => n + 1)}>Refresh</Button>
      </Box>
      {rows.length > 0 && <Paper component="ol" variant="outlined" sx={{ p: 0, listStyle: 'none' }}>
        {rows.slice(0, limit).map(({ id, label, time }) => (
          <Box component="li" key={id} sx={{ p: 2, display: 'flex', flexWrap: 'wrap', gap: 1,
            justifyContent: 'space-between', '& + li': { borderTop: 1, borderColor: 'divider' } }}>
            <strong>{label}</strong>
            <time dateTime={time}>{new Date(time).toLocaleString()}</time>
          </Box>
        ))}
      </Paper>}
      {rows.length > limit && <Button onClick={() => setLimit(n => n + 20)}>Show more</Button>}
    </>
  );
}
