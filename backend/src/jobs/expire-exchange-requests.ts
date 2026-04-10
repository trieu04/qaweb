import { getDatabase } from "../db/connection.js";

export function expirePendingExchangeRequests(now = new Date()) {
  const db = getDatabase();

  const result = db.prepare(
    `UPDATE exchange_requests
     SET status = 'expired', updated_at = ?
     WHERE status = 'pending' AND expires_at <= ?`
  ).run(now.toISOString(), now.toISOString());

  return { expiredCount: Number(result.changes) };
}
