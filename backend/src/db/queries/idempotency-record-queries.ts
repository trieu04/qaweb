import { getDatabase } from "../connection.js";

export type IdempotencyRecord = {
  actorId: string;
  routeKey: string;
  idempotencyKey: string;
  requestHash: string;
  responseStatus: number;
  responseBodyJson: string;
  createdAt: string;
  expiresAt: string;
};

export function getIdempotencyRecord(actorId: string, routeKey: string, idempotencyKey: string) {
  const row = getDatabase()
    .prepare(
      `SELECT actor_id, route_key, idempotency_key, request_hash, response_status, response_body_json, created_at, expires_at
       FROM idempotency_records
       WHERE actor_id = ? AND route_key = ? AND idempotency_key = ?`
    )
    .get(actorId, routeKey, idempotencyKey) as
    | {
        actor_id: string;
        route_key: string;
        idempotency_key: string;
        request_hash: string;
        response_status: number;
        response_body_json: string;
        created_at: string;
        expires_at: string;
      }
    | undefined;

  if (!row) {
    return null;
  }

  return {
    actorId: row.actor_id,
    routeKey: row.route_key,
    idempotencyKey: row.idempotency_key,
    requestHash: row.request_hash,
    responseStatus: row.response_status,
    responseBodyJson: row.response_body_json,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
  } satisfies IdempotencyRecord;
}

export function saveIdempotencyRecord(record: IdempotencyRecord) {
  getDatabase()
    .prepare(
      `INSERT INTO idempotency_records (
        actor_id, route_key, idempotency_key, request_hash, response_status, response_body_json, created_at, expires_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      record.actorId,
      record.routeKey,
      record.idempotencyKey,
      record.requestHash,
      record.responseStatus,
      record.responseBodyJson,
      record.createdAt,
      record.expiresAt
    );
}
