import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, clearCsrfToken, resolveApiBase } from '../api/client';

describe('API client production configuration', () => {
  afterEach(() => {
    clearCsrfToken();
    vi.restoreAllMocks();
  });

  it('resolves VITE_API_BASE_URL without duplicating /api/v1', () => {
    expect(resolveApiBase('https://campus-business-hub-api.onrender.com', undefined)).toBe(
      'https://campus-business-hub-api.onrender.com/api/v1',
    );
    expect(resolveApiBase('https://campus-business-hub-api.onrender.com/', undefined)).toBe(
      'https://campus-business-hub-api.onrender.com/api/v1',
    );
    expect(resolveApiBase('https://campus-business-hub-api.onrender.com/api/v1', undefined)).toBe(
      'https://campus-business-hub-api.onrender.com/api/v1',
    );
    expect(resolveApiBase('', undefined)).toBe('/api/v1');
  });

  it('sends credentials: include and X-CSRF-Token on mutating requests', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ csrf_token: 'test-csrf-token' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ ok: true }),
      });

    vi.stubGlobal('fetch', fetchMock);

    const data = await api.post('/auth/login', { email: 'a@aau.edu.et', password: 'secret' });
    expect(data).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const [csrfUrl, csrfOpts] = fetchMock.mock.calls[0];
    expect(csrfUrl).toBe('/api/v1/auth/csrf');
    expect(csrfOpts.credentials).toBe('include');

    const [postUrl, postOpts] = fetchMock.mock.calls[1];
    expect(postUrl).toBe('/api/v1/auth/login');
    expect(postOpts.credentials).toBe('include');
    expect(postOpts.headers['X-CSRF-Token']).toBe('test-csrf-token');
  });
});
