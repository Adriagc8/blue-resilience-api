import request from 'supertest';
import app from '../../src/app';

describe('Auth middleware integration', () => {
  it('GET /v1/map without Authorization returns 401', async () => {
    const res = await request(app)
      .get('/v1/map')
      .query({ bbox: '-1,-1,1,1', window: 'weekly' });
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  it('GET /v1/map with invalid token returns 401', async () => {
    const res = await request(app)
      .get('/v1/map')
      .set('Authorization', 'Bearer invalid-token')
      .query({ bbox: '-1,-1,1,1', window: 'weekly' });
    expect(res.status).toBe(401);
  });

  it('GET /v1/map with valid test-token returns 200 and GeoJSON', async () => {
    const res = await request(app)
      .get('/v1/map')
      .set('Authorization', 'Bearer test-token')
      .query({ bbox: '-1,-1,1,1', window: 'weekly' });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('type', 'FeatureCollection');
    expect(res.body).toHaveProperty('features');
  });

  it('GET /v1/rankings without Authorization returns 401', async () => {
    const res = await request(app).get('/v1/rankings');
    expect(res.status).toBe(401);
  });

  it('GET /v1/rankings with test-token returns 200 and array', async () => {
    const res = await request(app)
      .get('/v1/rankings')
      .set('Authorization', 'Bearer test-token');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
