import Redis from 'ioredis';
import type { Config } from './config.js';

let redis: Redis | null = null;

export function getRedis(config: Config): Redis {
  if (!redis) {
    redis = new Redis({
      host: config.redisHost,
      port: config.redisPort,
      password: config.redisPassword,
      maxRetriesPerRequest: null,
      retryStrategy(times) {
        return Math.min(times * 100, 3000);
      },
    });

    redis.on('connect', () => {
      console.log('connected to Redis');
    });

    redis.on('error', (err) => {
      console.error('Redis error:', err.message);
    });
  }
  return redis;
}
