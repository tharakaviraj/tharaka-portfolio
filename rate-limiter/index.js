import { DurableObject } from "cloudflare:workers";

export class IpRateLimiter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(
        "CREATE TABLE IF NOT EXISTS rate_limit_state (id INTEGER PRIMARY KEY, count INTEGER NOT NULL, reset_at INTEGER NOT NULL)"
      );
    });
  }

  async limit(maxRequests, windowMs, now) {
    if (!Number.isInteger(maxRequests) || maxRequests < 1 || maxRequests > 100) {
      throw new TypeError("Invalid rate limit.");
    }
    if (!Number.isInteger(windowMs) || windowMs < 1000 || windowMs > 3600000) {
      throw new TypeError("Invalid rate-limit window.");
    }
    if (!Number.isSafeInteger(now) || now < 0) {
      throw new TypeError("Invalid clock value.");
    }

    // A single SQLite UPSERT is atomic. Concurrent requests cannot lose increments.
    const row = this.ctx.storage.sql.exec(
      "INSERT INTO rate_limit_state (id, count, reset_at) VALUES (1, 1, ?) " +
      "ON CONFLICT(id) DO UPDATE SET " +
      "count = CASE WHEN rate_limit_state.reset_at <= ? THEN 1 ELSE rate_limit_state.count + 1 END, " +
      "reset_at = CASE WHEN rate_limit_state.reset_at <= ? THEN excluded.reset_at ELSE rate_limit_state.reset_at END " +
      "RETURNING count, reset_at",
      now + windowMs,
      now,
      now
    ).one();

    if (row.count === 1) {
      await this.ctx.storage.setAlarm(row.reset_at + 60000);
    }

    return {
      allowed: row.count <= maxRequests,
      remaining: Math.max(0, maxRequests - row.count),
      resetAt: row.reset_at
    };
  }

  async alarm() {
    const rows = this.ctx.storage.sql.exec(
      "SELECT reset_at FROM rate_limit_state WHERE id = 1"
    ).toArray();

    if (rows.length === 0) return;

    if (rows[0].reset_at <= Date.now()) {
      this.ctx.storage.sql.exec("DELETE FROM rate_limit_state WHERE id = 1");
      return;
    }

    // If an older alarm fires after a newer window has begun, preserve that window.
    await this.ctx.storage.setAlarm(rows[0].reset_at + 60000);
  }
}

export default {
  async fetch() {
    // The Worker is a private Durable Object host, not a public API.
    return new Response("Not found", {
      status: 404,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff"
      }
    });
  }
};
