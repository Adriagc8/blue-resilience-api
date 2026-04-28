// Global test setup: timeout and teardown to avoid open handles (pg pool, Redis)
jest.setTimeout(10000);

afterAll(async () => {
  try {
    const { closePool } = await import('../src/db/pool');
    await closePool();
  } catch {
    // ignore
  }
  try {
    const { closeRedis } = await import('../src/db/redis');
    await closeRedis();
  } catch {
    // ignore
  }
});
