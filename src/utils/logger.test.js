import { logEvent } from './logger';
import { push } from 'firebase/database';
import { getAuth } from 'firebase/auth';

jest.mock('../firebaseConfig', () => ({ db: {} }));
jest.mock('firebase/auth', () => ({ getAuth: jest.fn() }));
jest.mock('firebase/database', () => ({ ref: (_db, path) => ({ path }), push: jest.fn() }));

describe('logEvent', () => {
  beforeEach(() => {
    push.mockReset();
    localStorage.clear();
    getAuth.mockReturnValue({ currentUser: { uid: 'carer1' } });
  });

  it('sends only self-owned fields allowed by the original rules', async () => {
    expect(await logEvent('Exported logs', {
      targetUserId: 'other', count: 3, format: 'csv', error: 'private', source: 'dashboard',
    })).toBe(true);
    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith({ path: 'userLogs/carer1' }, {
      carerId: 'carer1', targetUserId: 'carer1', action: 'Exported logs',
      level: 'INFO', timestamp: expect.any(Number), count: 3,
    });
    expect(localStorage.getItem('dashboardLogs')).toBeNull();
  });

  it('does not write when signed out or the action is malformed', async () => {
    expect(await logEvent('x'.repeat(201))).toBe(false);
    expect(await logEvent({})).toBe(false);
    getAuth.mockReturnValue({ currentUser: null });
    expect(await logEvent('Exported logs')).toBe(false);
    expect(push).not.toHaveBeenCalled();
  });

  it('drops invalid counts and never stores failed events on a shared device', async () => {
    push.mockRejectedValueOnce(new Error('denied'));
    expect(await logEvent('Exported logs', { count: 'bad' })).toBe(false);
    expect(push.mock.calls[0][1].count).toBeUndefined();
    expect(localStorage.getItem('dashboardLogs')).toBeNull();
  });
});
