import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';
import apiClient, { getCsrfToken } from '../apiClient.js';

describe('apiClient CSRF caching & 401 refresh queue', () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    vi.restoreAllMocks();
    if (typeof window === 'undefined') {
      globalThis.window = { dispatchEvent: vi.fn() };
    }
  });

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it('caches and deduplicates concurrent CSRF token fetches in cross-origin environments', async () => {
    const getSpy = vi.spyOn(axios, 'get').mockResolvedValue({
      data: { data: { csrfToken: 'csrf-token-1' } },
    });

    const [t1, t2] = await Promise.all([getCsrfToken(true), getCsrfToken()]);
    expect(t1).toBe('csrf-token-1');
    expect(t2).toBe('csrf-token-1');
    expect(getSpy).toHaveBeenCalledTimes(1);

    const t3 = await getCsrfToken();
    expect(t3).toBe('csrf-token-1');
    expect(getSpy).toHaveBeenCalledTimes(1);
  });

  it('queues concurrent 401 responses behind a single /auth/refresh call and replays both requests', async () => {
    vi.spyOn(axios, 'get').mockResolvedValue({
      data: { data: { csrfToken: 'csrf-fresh' } },
    });
    const postSpy = vi.spyOn(axios, 'post').mockResolvedValue({
      data: { success: true },
    });

    let attemptMap = new Map();
    apiClient.defaults.adapter = async (config) => {
      const count = (attemptMap.get(config.url) || 0) + 1;
      attemptMap.set(config.url, count);
      if (count === 1) {
        const err = new Error('Unauthorized');
        err.config = config;
        err.response = { status: 401, data: {} };
        throw err;
      }
      return { status: 200, data: { ok: config.url }, headers: {}, config };
    };

    const [r1, r2] = await Promise.all([
      apiClient.get('/appointments/a'),
      apiClient.get('/appointments/b'),
    ]);

    expect(r1.data).toEqual({ ok: '/appointments/a' });
    expect(r2.data).toEqual({ ok: '/appointments/b' });
    expect(postSpy).toHaveBeenCalledTimes(1);
    expect(postSpy.mock.calls[0][1]).toEqual({});
    expect(postSpy.mock.calls[0][2].headers['X-CSRF-Token']).toBe('csrf-fresh');
  });
});
