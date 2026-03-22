import { randomUUID } from 'node:crypto';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp } from '../src/app.js';
import type { FastifyInstance } from 'fastify';

describe('products API (partial)', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/products returns 200 and an empty array', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/products' });
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body)).toEqual([]);
  });

  it('GET /api/products/:id returns 400 when id is not a valid UUID', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/products/not-a-uuid',
    });
    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.body) as { message: string };
    expect(body.message).toBeTruthy();
  });

  it('GET /api/products/:id returns 404 when UUID is valid but product is missing', async () => {
    const res = await app.inject({
      method: 'GET',
      url: `/api/products/${randomUUID()}`,
    });
    expect(res.statusCode).toBe(404);
    const body = JSON.parse(res.body) as { message: string };
    expect(body.message).toBeTruthy();
  });

  it('GET /unknown returns 404 with a friendly message', async () => {
    const res = await app.inject({ method: 'GET', url: '/unknown' });
    expect(res.statusCode).toBe(404);
    const body = JSON.parse(res.body) as { message: string };
    expect(body.message).toBeTruthy();
  });
});
