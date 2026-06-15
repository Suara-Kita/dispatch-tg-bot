# Dispatch TG Bot — Suara Kita

Consumes approved issues from `dispatch_telegram_queue` and sends them to citizens via Telegram Bot API. Reports dispatch results (success/error) back to `queue:dispatched`.

## Architecture

```
Dashboard POST /approve → LPUSH dispatch_telegram_queue
                                    ↓
                          dispatch-tg-bot (BRPOP)
                                    ↓
                    bot.sendMessage(response_id, summary)
                           ↓                ↓
              LPUSH queue:dispatched    LPUSH queue:dispatched
              { status: "success" }     { status: "error", error: "..." }
                           ↓                ↓
                  main-engine-processor (updates interaction status)
```

## Quick Start

```bash
cp .env.example .env
# Edit .env with your TELEGRAM_BOT_TOKEN
npm install
npm run dev
```

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | Bot token from BotFather | — |
| `REDIS_HOST` | Redis host | `localhost` |
| `REDIS_PORT` | Redis port | `6380` |
| `REDIS_PASSWORD` | Redis password | `redis` |
| `DISPATCH_TELEGRAM_QUEUE` | Queue to consume | `dispatch_telegram_queue` |
| `DISPATCH_RESULT_QUEUE` | Queue for results | `queue:dispatched` |
| `LOG_LEVEL` | Logging level | `info` |

## Related Repositories

- [infrastructure](https://github.com/Suara-Kita/infrastructure) — Docker Compose for Redis, PostgreSQL, Neo4j
- [telegram-bot](https://github.com/Suara-Kita/telegram-bot) — Ingestion bot
- [main-engine-processor](https://github.com/Suara-Kita/main-engine-processor) — Consumes `queue:dispatched` to update status
- [dashboard](https://github.com/Suara-Kita/dashboard) — Admin UI that triggers dispatch
