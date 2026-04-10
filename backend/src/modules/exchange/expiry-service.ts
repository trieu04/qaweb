import { getDatabase } from "../../db/connection.js";
import { expirePendingExchangeRequests } from "../../jobs/expire-exchange-requests.js";

export function runExpirySweep(now = new Date()) {
  return expirePendingExchangeRequests(now);
}

export function expireRequestIfStale(requestId: string, now = new Date()) {
  const db = getDatabase();
  const request = db
    .prepare(`SELECT status, expires_at FROM exchange_requests WHERE id = ?`)
    .get(requestId) as { status: string; expires_at: string } | undefined;

  if (!request) {
    return false;
  }

  if (request.status !== "pending") {
    return false;
  }

  if (request.expires_at > now.toISOString()) {
    return false;
  }

  db.prepare(`UPDATE exchange_requests SET status = 'expired', updated_at = ? WHERE id = ?`).run(now.toISOString(), requestId);

  return true;
}
