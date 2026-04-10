import { getDatabase } from "../../db/connection.js";

export type LimitType = "request-create" | "chat-send";

const limitConfig: Record<LimitType, { max: number; windowMs: number }> = {
  "request-create": { max: 10, windowMs: 24 * 60 * 60 * 1000 },
  "chat-send": { max: 30, windowMs: 5 * 60 * 1000 },
};

export function consumeRateLimit(subjectId: string, limitType: LimitType) {
  const db = getDatabase();
  const now = new Date();
  const config = limitConfig[limitType];
  const windowStart = new Date(now.getTime() - config.windowMs).toISOString();
  const currentWindowStart = new Date(now.getTime() - (now.getTime() % config.windowMs)).toISOString();
  const currentWindowEnd = new Date(new Date(currentWindowStart).getTime() + config.windowMs).toISOString();

  db.prepare(
    `DELETE FROM rate_limit_buckets WHERE limit_type = ? AND subject_id = ? AND window_end <= ?`
  ).run(limitType, subjectId, windowStart);

  const existing = db
    .prepare(
      `SELECT usage_count FROM rate_limit_buckets WHERE subject_id = ? AND limit_type = ? AND window_start = ?`
    )
    .get(subjectId, limitType, currentWindowStart) as { usage_count: number } | undefined;

  if (existing && existing.usage_count >= config.max) {
    return { allowed: false as const, remaining: 0 };
  }

  db.prepare(
    `INSERT INTO rate_limit_buckets (subject_id, limit_type, window_start, window_end, usage_count)
     VALUES (?, ?, ?, ?, 1)
     ON CONFLICT(subject_id, limit_type, window_start)
     DO UPDATE SET usage_count = usage_count + 1, window_end = excluded.window_end`
  ).run(subjectId, limitType, currentWindowStart, currentWindowEnd);

  const nextUsageCount = (existing?.usage_count ?? 0) + 1;

  return { allowed: true as const, remaining: Math.max(config.max - nextUsageCount, 0) };
}
