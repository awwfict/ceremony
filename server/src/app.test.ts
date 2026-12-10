import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from './app.js';

describe('health endpoints', () => {
  let close: (() => Promise<void>) | undefined;

  afterEach(async () => {
    await close?.();
    close = undefined;
  });

  it('reports liveness without depending on PostgreSQL', async () => {
    const checkDatabase = vi.fn(async () => { throw new Error('database down'); });
    const app = await buildApp({ webOrigin: 'http://localhost:5173', checkDatabase });
    close = () => app.close();

    const response = await app.inject({ method: 'GET', url: '/health/live' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok' });
    expect(checkDatabase).not.toHaveBeenCalled();
  });

  it('reports readiness only when PostgreSQL responds', async () => {
    const app = await buildApp({
      webOrigin: 'http://localhost:5173',
      checkDatabase: async () => undefined,
    });
    close = () => app.close();

    const response = await app.inject({ method: 'GET', url: '/health/ready' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      status: 'ready',
      dependencies: { database: 'ok' },
    });
  });

  it('returns 503 when PostgreSQL is unavailable', async () => {
    const app = await buildApp({
      webOrigin: 'http://localhost:5173',
      checkDatabase: async () => { throw new Error('database down'); },
    });
    close = () => app.close();

    const response = await app.inject({ method: 'GET', url: '/health/ready' });
    expect(response.statusCode).toBe(503);
    expect(response.json()).toEqual({
      status: 'not_ready',
      dependencies: { database: 'unavailable' },
    });
  });
});
