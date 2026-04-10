import { randomUUID } from "node:crypto";

import { getDatabase, withTransaction } from "../../db/connection.js";
import { updateBookListingReservation } from "../../db/queries/book-listing-queries.js";
import { writeAuditEvent } from "../safety/audit-service.js";
import { AppError } from "../../lib/errors.js";

type RequestStatus = "pending" | "accepted" | "rejected" | "expired" | "completed";

type ExchangeRequestRecord = {
  id: string;
  requesterId: string;
  recipientId: string;
  requestedBookId: string;
  status: RequestStatus;
};

function getExchangeRequest(requestId: string) {
  const row = getDatabase()
    .prepare(
      `SELECT id, requester_id, recipient_id, requested_book_id, status
       FROM exchange_requests WHERE id = ?`
    )
    .get(requestId) as
    | { id: string; requester_id: string; recipient_id: string; requested_book_id: string; status: RequestStatus }
    | undefined;

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    requesterId: row.requester_id,
    recipientId: row.recipient_id,
    requestedBookId: row.requested_book_id,
    status: row.status,
  } satisfies ExchangeRequestRecord;
}

function getOfferedBookIds(requestId: string) {
  const rows = getDatabase()
    .prepare(`SELECT book_id FROM exchange_request_offered_books WHERE request_id = ? ORDER BY book_id ASC`)
    .all(requestId) as Array<{ book_id: string }>;

  return rows.map((row) => row.book_id);
}

function ensureOwner(actorId: string | null, request: ExchangeRequestRecord) {
  if (!actorId) {
    throw new AppError("UNAUTHORIZED", "Bạn cần đăng nhập để thực hiện thao tác này.");
  }

  if (request.recipientId !== actorId) {
    throw new AppError("FORBIDDEN", "Chỉ chủ sách mới được phản hồi yêu cầu này.");
  }
}

export function acceptExchangeRequest(actorId: string | null, requestId: string) {
  const request = getExchangeRequest(requestId);

  if (!request) {
    throw new AppError("NOT_FOUND", "Không tìm thấy yêu cầu trao đổi.");
  }

  ensureOwner(actorId, request);

  if (request.status !== "pending") {
    throw new AppError("CONFLICT", "Chỉ có thể chấp nhận yêu cầu đang chờ.");
  }

  const offeredBookIds = getOfferedBookIds(request.id);
  const now = new Date().toISOString();

  withTransaction(() => {
    getDatabase()
      .prepare(`UPDATE exchange_requests SET status = 'accepted', accepted_at = ?, updated_at = ? WHERE id = ?`)
      .run(now, now, request.id);

    getDatabase()
      .prepare(
        `UPDATE exchange_requests
         SET status = 'expired', updated_at = ?
         WHERE requested_book_id = ? AND id != ? AND status = 'pending'`
      )
      .run(now, request.requestedBookId, request.id);

    updateBookListingReservation([request.requestedBookId, ...offeredBookIds], "pending", request.id, now);

    getDatabase()
      .prepare(
        `INSERT OR IGNORE INTO chat_threads (
          id, exchange_request_id, participant_ids_json, context_label, unread_count_by_user_json, last_message_at, created_at
        ) VALUES (?, ?, ?, ?, '{}', NULL, ?)`
      )
      .run(
        randomUUID(),
        request.id,
        JSON.stringify([request.requesterId, request.recipientId]),
        `Trao đổi cho yêu cầu ${request.id}`,
        now
      );

    writeAuditEvent({
      actorId: request.recipientId,
      action: "request.accepted",
      resourceType: "exchange_request",
      resourceId: request.id,
      metadata: { requestedBookId: request.requestedBookId, offeredBookIds },
    });
  });

  return { id: request.id, status: "accepted" as const };
}

export function rejectExchangeRequest(actorId: string | null, requestId: string) {
  const request = getExchangeRequest(requestId);

  if (!request) {
    throw new AppError("NOT_FOUND", "Không tìm thấy yêu cầu trao đổi.");
  }

  ensureOwner(actorId, request);

  if (request.status !== "pending") {
    throw new AppError("CONFLICT", "Chỉ có thể từ chối yêu cầu đang chờ.");
  }

  const now = new Date().toISOString();

  getDatabase().prepare(`UPDATE exchange_requests SET status = 'rejected', updated_at = ? WHERE id = ?`).run(now, request.id);

  writeAuditEvent({
    actorId: request.recipientId,
    action: "request.rejected",
    resourceType: "exchange_request",
    resourceId: request.id,
  });

  return { id: request.id, status: "rejected" as const };
}

export function completeExchangeRequest(actorId: string | null, requestId: string) {
  const request = getExchangeRequest(requestId);

  if (!request) {
    throw new AppError("NOT_FOUND", "Không tìm thấy yêu cầu trao đổi.");
  }

  if (!actorId) {
    throw new AppError("UNAUTHORIZED", "Bạn cần đăng nhập để hoàn tất yêu cầu trao đổi.");
  }

  if (request.requesterId !== actorId && request.recipientId !== actorId) {
    throw new AppError("FORBIDDEN", "Chỉ người tham gia trao đổi mới được hoàn tất yêu cầu.");
  }

  if (request.status !== "accepted") {
    throw new AppError("CONFLICT", "Chỉ có thể hoàn tất yêu cầu đã được chấp nhận.");
  }

  const offeredBookIds = getOfferedBookIds(request.id);
  const now = new Date().toISOString();

  withTransaction(() => {
    getDatabase()
      .prepare(`UPDATE exchange_requests SET status = 'completed', completed_at = ?, updated_at = ? WHERE id = ?`)
      .run(now, now, request.id);

    updateBookListingReservation([request.requestedBookId, ...offeredBookIds], "exchanged", request.id, now);

    writeAuditEvent({
      actorId: actorId,
      action: "request.completed",
      resourceType: "exchange_request",
      resourceId: request.id,
      metadata: { requestedBookId: request.requestedBookId, offeredBookIds },
    });
  });

  return { id: request.id, status: "completed" as const };
}
