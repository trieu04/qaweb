import { createIdempotencyKey, requestJson } from "@/lib/api";
import type {
  CreatePublicCommentInput,
  ModerationDecisionInput,
  ModerationQueueResponse,
  ModerationQueueStatusFilter,
  PublicCommentSubmissionResult,
} from "@/lib/types";

export async function createPublicComment(input: CreatePublicCommentInput) {
  return requestJson<PublicCommentSubmissionResult>("/public-comments", {
    method: "POST",
    idempotencyKey: createIdempotencyKey("public-comment"),
    body: input,
  });
}

export async function getModerationQueue(status: ModerationQueueStatusFilter = "pending_review") {
  const searchParams = new URLSearchParams();

  if (status !== "all") {
    searchParams.set("status", status);
  }

  const query = searchParams.toString();

  return requestJson<ModerationQueueResponse>(`/moderation/comments${query ? `?${query}` : ""}`);
}

export async function approveModeratedComment(commentId: string) {
  return requestJson<{ id: string; visibilityStatus: string }>(`/moderation/comments/${commentId}/approve`, {
    method: "POST",
    idempotencyKey: createIdempotencyKey("moderation-approve"),
  });
}

export async function hideModeratedComment(commentId: string, input: ModerationDecisionInput) {
  return requestJson<{ id: string; visibilityStatus: string }>(`/moderation/comments/${commentId}/hide`, {
    method: "POST",
    idempotencyKey: createIdempotencyKey("moderation-hide"),
    body: input,
  });
}

export async function restoreModeratedComment(commentId: string) {
  return requestJson<{ id: string; visibilityStatus: string }>(`/moderation/comments/${commentId}/restore`, {
    method: "POST",
    idempotencyKey: createIdempotencyKey("moderation-restore"),
  });
}
