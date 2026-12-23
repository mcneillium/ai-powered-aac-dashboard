import React from 'react';
import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from './Login';
import { useAuth } from '../contexts/AuthContext';

jest.mock('../firebaseConfig', () => ({ auth: {} }));
jest.mock('../contexts/AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('firebase/auth', () => ({ sendPasswordResetEmail: jest.fn() }));

test('renders login form and allows user input without exposing error details', async () => {
  const signIn = jest.fn().mockRejectedValue(new Error('private error'));
  useAuth.mockReturnValue({ signIn });
  render(<MemoryRouter><Login /></MemoryRouter>);
  const email = screen.getByLabelText('Email');
  const password = screen.getByLabelText('Password');
  const login = screen.getByRole('button', { name: 'Sign in' });
  fireEvent.change(email, { target: { value: 'test@example.com' } });
  fireEvent.change(password, { target: { value: 'password123' } });
  expect(email.value).toBe('test@example.com');
  expect(password.value).toBe('password123');
  expect(login).toBeInTheDocument();
  fireEvent.click(login);
  await waitFor(() => expect(signIn).toHaveBeenCalledWith(email.value, password.value));
  expect(await screen.findByRole('alert')).toHaveTextContent('Check your connection');
  expect(screen.queryByText('private error')).toBeNull();
});

test('sign-in offers local account guidance without pointing at unpublished pages', () => {
  useAuth.mockReturnValue({ signIn: jest.fn() });
  render(<MemoryRouter><Login /></MemoryRouter>);
  expect(screen.getByText('Privacy on this dashboard')).toBeInTheDocument();
  expect(screen.getByText('How to delete your account')).toBeInTheDocument();
  expect(document.querySelector('a[href="/privacy.html"],a[href="/delete-account.html"]')).toBeNull();
});
