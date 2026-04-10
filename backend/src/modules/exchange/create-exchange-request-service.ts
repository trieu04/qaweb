import { randomUUID } from "node:crypto";

import { AppError } from "../../lib/errors.js";
import { optionalTrimmedString, parseWithSchema, vietnameseTextSchema } from "../../lib/validation.js";
import { withTransaction, getDatabase } from "../../db/connection.js";
import { insertExchangeRequest, listExchangeRequests } from "../../db/queries/exchange-request-queries.js";
import { insertExchangeRequestOfferedBooks } from "../../db/queries/exchange-request-offered-book-queries.js";
import { getIdempotencyRecord, saveIdempotencyRecord } from "../../db/queries/idempotency-record-queries.js";
import { writeAuditEvent } from "../safety/audit-service.js";
import { consumeRateLimit } from "../safety/rate-limit-service.js";
import { z } from "zod";

const createExchangeRequestSchema = z.object({
  requestedBookId: z.string().trim().min(1),
  offeredBookIds: z.array(z.string().trim().min(1)).min(1, "Cần chọn ít nhất một sách đề xuất."),
  locationLabel: vietnameseTextSchema.max(120, "Địa điểm hẹn không được vượt quá 120 ký tự."),
  message: optionalTrimmedString(500),
});

type CreateExchangeRequestInput = {
  actorId: string | null;
  idempotencyKey: string | null;
  idempotencyHash: string | null;
  payload: unknown;
};

function getActiveUser(id: string) {
  return getDatabase()
    .prepare(`SELECT id FROM user_profiles WHERE id = ? AND is_active = 1`)
    .get(id) as { id: string } | undefined;
}

function getBook(id: string) {
  return getDatabase()
    .prepare(`SELECT id, owner_id, availability_status FROM book_listings WHERE id = ?`)
    .get(id) as { id: string; owner_id: string; availability_status: string } | undefined;
}

export function createExchangeRequest(input: CreateExchangeRequestInput) {
  if (!input.actorId) {
    throw new AppError("UNAUTHORIZED", "Bạn cần đăng nhập để gửi yêu cầu trao đổi.");
  }

  if (!input.idempotencyKey || !input.idempotencyHash) {
    throw new AppError("BAD_REQUEST", "Thiếu Idempotency-Key cho yêu cầu tạo mới.");
  }

  const actorId = input.actorId;
  const idempotencyKey = input.idempotencyKey;
  const idempotencyHash = input.idempotencyHash;

  const existingIdempotencyRecord = getIdempotencyRecord(actorId, "exchange-request:create", idempotencyKey);

  if (existingIdempotencyRecord) {
      if (existingIdempotencyRecord.requestHash !== idempotencyHash) {
      throw new AppError("CONFLICT", "Idempotency-Key đã được dùng cho payload khác.");
    }

    return {
      statusCode: existingIdempotencyRecord.responseStatus,
      body: JSON.parse(existingIdempotencyRecord.responseBodyJson) as Record<string, unknown>,
    };
  }

  const actor = getActiveUser(actorId);

  if (!actor) {
    throw new AppError("UNAUTHORIZED", "Không tìm thấy thành viên hiện tại.");
  }

  const rateLimit = consumeRateLimit(actorId, "request-create");

  if (!rateLimit.allowed) {
    throw new AppError("RATE_LIMITED", "Bạn đã gửi quá nhiều yêu cầu trao đổi trong hôm nay.");
  }

  const parsed = parseWithSchema(createExchangeRequestSchema, input.payload);
  const requestedBook = getBook(parsed.requestedBookId);

  if (!requestedBook || requestedBook.availability_status !== "available") {
    throw new AppError("BAD_REQUEST", "Đầu sách yêu cầu không còn khả dụng.");
  }

  if (requestedBook.owner_id === actorId) {
    throw new AppError("BAD_REQUEST", "Bạn không thể gửi yêu cầu cho sách của chính mình.");
  }

  const offeredBooks = parsed.offeredBookIds.map((bookId) => getBook(bookId));

  if (offeredBooks.some((book) => !book || book.owner_id !== actorId || book.availability_status !== "available")) {
    throw new AppError("BAD_REQUEST", "Sách đề xuất phải thuộc về bạn và đang khả dụng.");
  }

  const duplicatePendingRequest = getDatabase()
    .prepare(
      `SELECT id FROM exchange_requests
       WHERE requester_id = ? AND recipient_id = ? AND requested_book_id = ? AND status = 'pending'`
    )
    .get(actorId, requestedBook.owner_id, parsed.requestedBookId) as { id: string } | undefined;

  if (duplicatePendingRequest) {
    throw new AppError("CONFLICT", "Yêu cầu trao đổi tương tự đã tồn tại.", {
      requestId: duplicatePendingRequest.id,
    });
  }

  const createdAt = new Date();
  const expiresAt = new Date(createdAt.getTime() + 7 * 24 * 60 * 60 * 1000);
  const requestId = randomUUID();

  const responseBody = withTransaction(() => {
    insertExchangeRequest({
      id: requestId,
      requesterId: actorId,
      recipientId: requestedBook.owner_id,
      requestedBookId: parsed.requestedBookId,
      message: parsed.message ?? null,
      locationLabel: parsed.locationLabel,
      status: "pending",
      createdAt: createdAt.toISOString(),
      updatedAt: createdAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      idempotencyKey: idempotencyKey,
    });

    insertExchangeRequestOfferedBooks(requestId, parsed.offeredBookIds, createdAt.toISOString());

    const response = {
      id: requestId,
      status: "pending",
      requesterId: actorId,
      recipientId: requestedBook.owner_id,
      requestedBookId: parsed.requestedBookId,
      offeredBookIds: parsed.offeredBookIds,
      locationLabel: parsed.locationLabel,
      message: parsed.message ?? null,
      createdAt: createdAt.toISOString(),
      updatedAt: createdAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };

    saveIdempotencyRecord({
      actorId: actorId,
      routeKey: "exchange-request:create",
      idempotencyKey: idempotencyKey,
      requestHash: idempotencyHash,
      responseStatus: 201,
      responseBodyJson: JSON.stringify(response),
      createdAt: createdAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
    });

    writeAuditEvent({
      actorId: actorId,
      action: "request.created",
      resourceType: "exchange_request",
      resourceId: requestId,
      metadata: {
        requestedBookId: parsed.requestedBookId,
        offeredBookIds: parsed.offeredBookIds,
      },
    });

    return response;
  });

  return {
    statusCode: 201,
    body: responseBody,
  };
}

export function getExchangeRequests(actorId: string | null, query: { tab: "incoming" | "outgoing"; status?: string }) {
  if (!actorId) {
    throw new AppError("UNAUTHORIZED", "Bạn cần đăng nhập để xem yêu cầu trao đổi.");
  }

  const filters: { tab: "incoming" | "outgoing"; status?: string } = { tab: query.tab };

  if (query.status !== undefined) {
    filters.status = query.status;
  }

  return {
    items: listExchangeRequests(actorId, filters.tab, filters.status),
  };
}
