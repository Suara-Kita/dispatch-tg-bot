import 'dotenv/config';
import { Telegraf } from 'telegraf';
import { loadConfig } from './config.js';
import { getRedis } from './redis.js';
import { startDispatcher } from './dispatcher.js';

async function main(): Promise<void> {
  const config = loadConfig();

  const redis = getRedis(config);
  const bot = new Telegraf(config.telegramBotToken);

  console.log('dispatch-tg-bot starting');

  await startDispatcher(config, redis, bot);
}

main().catch((err) => {
  console.error('fatal error:', err);
  process.exit(1);
});
