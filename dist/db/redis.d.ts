import Redis from 'ioredis';
export declare function getRedis(): Redis | null;
export declare function redisGet(key: string): Promise<string | null>;
export declare function redisSet(key: string, value: string, ttlSeconds: number): Promise<void>;
export declare function closeRedis(): Promise<void>;
//# sourceMappingURL=redis.d.ts.map