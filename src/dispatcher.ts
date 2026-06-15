import Redis from 'ioredis';
import { Telegraf } from 'telegraf';
import type { Config } from './config.js';

interface DispatchPayload {
  ingestion_id: string;
  response_id: string;
  response: string;
  primary_category?: string;
  urgency?: string;
  approved_at?: string;
}

const DISPATCH_POLL_TIMEOUT = 30;

export async function startDispatcher(config: Config, redis: Redis, bot: Telegraf): Promise<void> {
  console.log(`watching queue "${config.dispatchTelegramQueue}" for messages`);

  while (true) {
    try {
      const result = await redis.brpop(config.dispatchTelegramQueue, DISPATCH_POLL_TIMEOUT);

      if (!result) {
        continue;
      }

      const [, raw] = result;
      let payload: DispatchPayload;

      try {
        payload = JSON.parse(raw);
      } catch {
        console.error('failed to parse dispatch payload, skipping');
        continue;
      }

      if (!payload.ingestion_id || !payload.response_id) {
        console.error({ payload }, 'invalid dispatch payload: missing ingestion_id or response_id');
        continue;
      }

      const chatId = payload.response_id;
      const message = formatDispatchMessage(payload);

      try {
        await bot.telegram.sendMessage(chatId, message);
        console.log({ ingestion_id: payload.ingestion_id }, 'message dispatched successfully');

        await redis.lpush(
          config.dispatchResultQueue,
          JSON.stringify({ ingestion_id: payload.ingestion_id, status: 'success' }),
        );
        await redis.incr('stats:dispatcher:telegram:dispatched');
      } catch (sendErr) {
        const errorMessage = sendErr instanceof Error ? sendErr.message : String(sendErr);
        console.error({ ingestion_id: payload.ingestion_id, error: errorMessage }, 'dispatch failed');

        await redis.lpush(
          config.dispatchResultQueue,
          JSON.stringify({ ingestion_id: payload.ingestion_id, status: 'error', error: errorMessage }),
        );
        await redis.incr('stats:dispatcher:telegram:failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      console.error({ error: errorMessage }, 'BRPOP failed, reconnecting in 5s');
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
}

function formatDispatchMessage(payload: DispatchPayload): string {
  return payload.response;
}
