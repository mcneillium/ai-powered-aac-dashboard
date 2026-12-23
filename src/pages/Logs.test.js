import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { onValue } from 'firebase/database';
import { useAuth } from '../contexts/AuthContext';
import { subscribeRecentLogs } from '../utils/userLogs';
import PrivateRoute from '../PrivateRoute';
import Logs from './Logs';

jest.mock('../firebaseConfig', () => ({ db: {} }));
jest.mock('../contexts/AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('../utils/userLogs', () => ({ subscribeRecentLogs: jest.fn() }));
jest.mock('firebase/database', () => ({ ref: jest.fn(), onValue: jest.fn() }));

test('changing account clears rows immediately and ignores a late callback', () => {
  const stop = jest.fn();
  onValue.mockImplementation((_, cb) => {
    cb({ val: () => true });
    return jest.fn();
  });
  subscribeRecentLogs.mockReturnValue(stop);
  const view = uid => {
    useAuth.mockReturnValue({ authReady: true, currentUser: { uid } });
    return <MemoryRouter><PrivateRoute><Logs /></PrivateRoute></MemoryRouter>;
  };
  const { rerender } = render(view('a'));
  const publish = subscribeRecentLogs.mock.calls[0][1];
  const rows = [{ id: 'event', timestamp: 1, action: 'logs_synced' }];
  act(() => publish(rows));
  expect(screen.getByText('Activity synced')).toBeInTheDocument();
  rerender(view('b'));
  expect(stop).toHaveBeenCalledTimes(1);
  expect(subscribeRecentLogs.mock.calls.map(call => call[0])).toEqual([['a'], ['b']]);
  act(() => publish(rows));
  expect(screen.queryByText('Activity synced')).toBeNull();
  act(() => subscribeRecentLogs.mock.calls[1][2].onError());
  expect(screen.getByRole('alert')).toHaveTextContent('Cannot read');
  expect(screen.getByRole('button', { name: /Download/ })).toBeDisabled();
});

test('disconnects and permission failures invalidate queued callbacks', () => {
  subscribeRecentLogs.mockClear();
  let connection;
  onValue.mockImplementation((_, cb) => {
    connection = online => cb({ val: () => online });
    return jest.fn();
  });
  const stop = jest.fn();
  subscribeRecentLogs.mockReturnValue(stop);
  useAuth.mockReturnValue({ authReady: true, currentUser: { uid: 'fixture' } });
  render(<MemoryRouter><PrivateRoute><Logs /></PrivateRoute></MemoryRouter>);
  const rows = [{ id: 'event', timestamp: 1, action: 'logs_synced' }];
  act(() => connection(true));
  const first = subscribeRecentLogs.mock.calls[0];
  act(() => first[1](rows));
  expect(screen.getByText('Activity synced')).toBeInTheDocument();
  act(() => connection(false));
  expect(stop).toHaveBeenCalledTimes(1);
  act(() => first[1](rows));
  expect(screen.queryByText('Activity synced')).toBeNull();
  act(() => connection(true));
  const second = subscribeRecentLogs.mock.calls[1];
  act(() => first[2].onError());
  expect(screen.queryByText(/Cannot read/)).toBeNull();
  act(() => second[2].onError());
  act(() => second[1](rows));
  expect(screen.getByRole('alert')).toHaveTextContent('Cannot read');
  expect(screen.getByRole('button', { name: /Download/ })).toBeDisabled();
});
