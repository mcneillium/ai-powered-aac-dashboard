import React, { useEffect, useState } from 'react';
import { Alert, Button, Stack, TextField, Typography } from '@mui/material';
import { ref, onValue, set } from 'firebase/database';
import { db } from '../firebaseConfig';
import { useAuth } from '../contexts/AuthContext';

export function validUid(value) {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(value);
}

function Invitation({ path }) {
  const [invite, setInvite] = useState(null);
  const [word, setWord] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  useEffect(() => {
    const unavailable = () => {
      setInvite(null);
      setError('Invitation unavailable or withdrawn.');
    };
    return onValue(ref(db, path), snap => {
      const value = snap.val();
      if (!value?.inviteId) return unavailable();
      setInvite(value);
      setError('');
    }, unavailable);
  }, [path]);

  async function write(field, value) {
    setPending(true);
    try {
      await set(ref(db, path + '/' + field), value);
    } catch {
      setError('Could not save. Please check the invitation.');
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      {error && <Alert severity="error">{error}</Alert>}
      {pending && <Typography role="status">Waiting for confirmation…</Typography>}
      {!invite && !error && <Typography role="status">Checking invitation…</Typography>}
      {invite && (invite.confirmedId !== invite.inviteId ?
        <Button variant="contained" disabled={pending} onClick={() => write('confirmedId', invite.inviteId)}>Accept invitation</Button>
        : invite.proposal ?
          <Typography role="status">{pending ? 'Sending…' : 'Suggestion submitted for review.'}</Typography>
          : <>
            <TextField label="Suggested word" value={word} inputProps={{ maxLength: 100 }}
              onChange={event => setWord(event.target.value)} />
            <Button variant="contained" disabled={pending || !word.trim()}
              onClick={() => write('proposal', { inviteId: invite.inviteId, word: word.trim() })}>Suggest word</Button>
          </>)}
    </>
  );
}

export default function Support() {
  const { currentUser } = useAuth();
  const [owner, setOwner] = useState('');
  const [path, setPath] = useState('');
  const valid = validUid(owner) && validUid(currentUser.uid) && owner !== currentUser.uid;
  return (
    <Stack spacing={2} sx={{ maxWidth: 480 }}>
      <Typography variant="h4" component="h1">Board support</Typography>
      <Alert severity="info">Local emulator only. Use synthetic accounts. Accept an invitation to suggest one word. The owner decides whether to add it.</Alert>
      <Typography>Your test ID is {currentUser.uid}</Typography>
      <TextField label="Inviting account ID" value={owner} onChange={e => {
        setOwner(e.target.value);
        setPath('');
      }} />
      {!path && <Button disabled={!valid} variant="outlined"
        onClick={() => setPath('boardSupport/' + owner + '/' + currentUser.uid)}>Find invitation</Button>}
      {path && <Invitation key={path} path={path} />}
    </Stack>
  );
}
