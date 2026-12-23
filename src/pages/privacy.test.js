import { validUid } from './Support';
import { activityRows } from './Logs';

jest.mock('../firebaseConfig', () => ({ db: {} }));
jest.mock('firebase/database', () => ({}));
jest.mock('firebase/auth', () => ({}));

test('emulator invitation paths cannot select ancestors or another pair', () => {
  expect(validUid('Test-123_ok')).toBe(true);
  for (const bad of [null, '', '..', 'helper/another', 'a.b', 'a#b', 'a'.repeat(129)]) {
    expect(validUid(bad)).toBe(false);
  }
});

test('legacy activity cannot expose speech, identities or formulas in exports and rows', () => {
  expect(activityRows([
    { id: '1', timestamp: 1, action: '=SUM(4)', word: 'private', targetUserId: 'other', sessionId: 's' },
    { id: '2', timestamp: 1e99, action: 'invalid date' },
    { id: '3', timestamp: 2, action: 'logs_synced', details: 'private' },
  ])).toEqual([
    { id: '1', label: 'App event', time: new Date(1).toISOString() },
    { id: '3', label: 'Activity synced', time: new Date(2).toISOString() },
  ]);
});
