import { getDatabase } from "../connection.js";

export type ExchangeRequestInsert = {
  id: string;
  requesterId: string;
  recipientId: string;
  requestedBookId: string;
  message: string | null;
  locationLabel: string;
  status: "pending";
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
  idempotencyKey: string;
};

export function insertExchangeRequest(input: ExchangeRequestInsert) {
  getDatabase()
    .prepare(
      `INSERT INTO exchange_requests (
        id, requester_id, recipient_id, requested_book_id, message, location_label,
        status, created_at, updated_at, expires_at, accepted_at, completed_at, idempotency_key
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?)`
    )
    .run(
      input.id,
      input.requesterId,
      input.recipientId,
      input.requestedBookId,
      input.message,
      input.locationLabel,
      input.status,
      input.createdAt,
      input.updatedAt,
      input.expiresAt,
      input.idempotencyKey
    );
}

export function listExchangeRequests(actorId: string, tab: "incoming" | "outgoing", status?: string) {
  const ownerColumn = tab === "incoming" ? "recipient_id" : "requester_id";
  const clauses = [`${ownerColumn} = ?`];
  const values: Array<string> = [actorId];

  if (status) {
    clauses.push("status = ?");
    values.push(status);
  }

  const rows = getDatabase()
    .prepare(
      `SELECT id, status, requester_id, recipient_id, requested_book_id, location_label, created_at, updated_at
       FROM exchange_requests
       WHERE ${clauses.join(" AND ")}
       ORDER BY created_at DESC, id ASC`
    )
    .all(...values) as Array<{
      id: string;
      status: string;
      requester_id: string;
      recipient_id: string;
      requested_book_id: string;
      location_label: string;
      created_at: string;
      updated_at: string;
    }>;

  const offeredBooksByRequest = getDatabase()
    .prepare(`SELECT request_id, book_id FROM exchange_request_offered_books`)
    .all() as Array<{ request_id: string; book_id: string }>;

  return rows.map((row) => ({
    id: row.id,
    status: row.status,
    requesterId: row.requester_id,
    recipientId: row.recipient_id,
    requestedBookId: row.requested_book_id,
    offeredBookIds: offeredBooksByRequest.filter((item) => item.request_id === row.id).map((item) => item.book_id),
    locationLabel: row.location_label,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}
