import request from 'supertest';
import type { Express } from 'express';
import app from '../../../src/app';

function createTestApp(): Express {
  return app;
}

describe('GET /v1/map', () => {
  const app = createTestApp();

  it('returns 401 without Authorization header', async () => {
    const res = await request(app)
      .get('/v1/map')
      .query({ bbox: '-1,-1,1,1', window: 'weekly' });
    expect(res.status).toBe(401);
  });

  it('returns 200 with valid token and GeoJSON structure', async () => {
    const res = await request(app)
      .get('/v1/map')
      .set('Authorization', 'Bearer test-token')
      .query({ bbox: '-1,-1,1,1', window: 'weekly' });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('type', 'FeatureCollection');
    expect(res.body).toHaveProperty('features');
    expect(Array.isArray(res.body.features)).toBe(true);
  });

  it('returns 400 when bbox is missing', async () => {
    const res = await request(app)
      .get('/v1/map')
      .set('Authorization', 'Bearer test-token')
      .query({ window: 'weekly' });
    expect(res.status).toBe(400);
  });
});

describe('GET /v1/rankings', () => {
  const app = createTestApp();

  it('returns 401 without Authorization header', async () => {
    const res = await request(app).get('/v1/rankings');
    expect(res.status).toBe(401);
  });

  it('returns 200 with valid token and array', async () => {
    const res = await request(app)
      .get('/v1/rankings')
      .set('Authorization', 'Bearer test-token');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
