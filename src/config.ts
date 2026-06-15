export interface Config {
  telegramBotToken: string;
  redisHost: string;
  redisPort: number;
  redisPassword: string;
  dispatchTelegramQueue: string;
  dispatchResultQueue: string;
  logLevel: string;
}

export function loadConfig(): Config {
  return {
    telegramBotToken: required('TELEGRAM_BOT_TOKEN'),
    redisHost: env('REDIS_HOST', 'localhost'),
    redisPort: parseInt(env('REDIS_PORT', '6380'), 10),
    redisPassword: env('REDIS_PASSWORD', 'redis'),
    dispatchTelegramQueue: env('DISPATCH_TELEGRAM_QUEUE', 'dispatch_telegram_queue'),
    dispatchResultQueue: env('DISPATCH_RESULT_QUEUE', 'queue:dispatched'),
    logLevel: env('LOG_LEVEL', 'info'),
  };
}

function env(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}
