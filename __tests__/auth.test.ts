import * as SecureStore from 'expo-secure-store';

import { clearAuthTokens, getAuthTokens, saveAuthTokens } from '@/features/auth/services/secure-storage';
import authReducer, {
  clearSession,
  setAuthenticatedUser,
  setRestoringSession,
  setSessionRestoreError,
} from '@/features/auth/store/auth-slice';
import { User, validateLoginForm, validateRegisterForm } from '@/features/auth/types/auth';

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  getItemAsync: jest.fn().mockResolvedValue(null),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
}));

describe('Authentication validation', () => {
  it('rejects empty username and password on login', () => {
    const errors = validateLoginForm({ username: '   ', password: '' });
    expect(errors.username).toBe('Username is required');
    expect(errors.password).toBe('Password is required');
  });

  it('rejects short password on login', () => {
    const errors = validateLoginForm({ username: 'emilys', password: '123' });
    expect(errors.username).toBeUndefined();
    expect(errors.password).toBe('Password must be at least 4 characters');
  });

  it('accepts valid login credentials', () => {
    const errors = validateLoginForm({ username: 'emilys', password: 'emilyspass' });
    expect(errors).toEqual({});
  });

  it('rejects invalid email and mismatched passwords on registration', () => {
    const errors = validateRegisterForm({
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'not-an-email',
      username: 'ada_l',
      password: 'password123',
      confirmPassword: 'differentPassword',
    });

    expect(errors.email).toBe('Please enter a valid email address');
    expect(errors.confirmPassword).toBe('Passwords do not match');
  });

  it('accepts valid registration input', () => {
    const errors = validateRegisterForm({
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.com',
      username: 'ada_l',
      password: 'password123',
      confirmPassword: 'password123',
    });

    expect(errors).toEqual({});
  });
});

describe('Auth Redux slice and session error classification', () => {
  const sampleUser: User = {
    id: 1,
    username: 'emilys',
    email: 'emily@example.com',
    firstName: 'Emily',
    lastName: 'Johnson',
  };

  it('sets authenticated user and clears restoring flags', () => {
    const initial = authReducer(undefined, { type: '@@INIT' });
    const next = authReducer(initial, setAuthenticatedUser(sampleUser));

    expect(next.isAuthenticated).toBe(true);
    expect(next.user).toEqual(sampleUser);
    expect(next.isRestoringSession).toBe(false);
    expect(next.sessionRestoreError).toBeNull();
  });

  it('records network session restore error and clears session on logout', () => {
    const withError = authReducer(
      undefined,
      setSessionRestoreError({
        isNetworkError: true,
        message: 'Could not connect to authentication service.',
      })
    );

    expect(withError.sessionRestoreError?.isNetworkError).toBe(true);
    expect(withError.isRestoringSession).toBe(false);

    const restoring = authReducer(withError, setRestoringSession(true));
    expect(restoring.isRestoringSession).toBe(true);

    const cleared = authReducer(restoring, clearSession());
    expect(cleared.isAuthenticated).toBe(false);
    expect(cleared.user).toBeNull();
    expect(cleared.sessionRestoreError).toBeNull();
  });
});

describe('Secure token storage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('stores, reads, and clears tokens via Expo SecureStore', async () => {
    await saveAuthTokens({ accessToken: 'acc-123', refreshToken: 'ref-456' });
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('orbit_access_token', 'acc-123');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('orbit_refresh_token', 'ref-456');

    (SecureStore.getItemAsync as jest.Mock)
      .mockResolvedValueOnce('acc-123')
      .mockResolvedValueOnce('ref-456');

    const tokens = await getAuthTokens();
    expect(tokens).toEqual({ accessToken: 'acc-123', refreshToken: 'ref-456' });

    await clearAuthTokens();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('orbit_access_token');
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('orbit_refresh_token');
  });
});
