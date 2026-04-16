import { randomUUID } from "node:crypto";

import { withTransaction } from "../../db/connection.js";
import {
  getPublicCommentById,
  insertModerationDecision,
  updatePublicCommentVisibility,
} from "../../db/queries/moderation-queries.js";
import { AppError } from "../../lib/errors.js";
import { writeModerationAuditEvent } from "../safety/audit-service.js";
import { assertModeratorAccess } from "./list-moderation-queue-service.js";

import type { ModerationDecisionValue, PublicCommentVisibilityStatus } from "./types.js";

type ApplyModerationDecisionInput = {
  actorId: string | null;
  commentId: string;
  decision: ModerationDecisionValue;
  reasonCode: string;
  reasonDetail?: string;
};

type DecisionConfig = {
  nextVisibilityStatus: PublicCommentVisibilityStatus;
  auditAction: "comment.approved" | "comment.hidden" | "comment.rejected" | "comment.restored";
  successMessage: string;
  allowedCurrentStatuses: PublicCommentVisibilityStatus[];
};

const decisionConfigByValue: Record<Extract<ModerationDecisionValue, "approve" | "hide" | "restore">, DecisionConfig> = {
  approve: {
    nextVisibilityStatus: "published",
    auditAction: "comment.approved",
    successMessage: "Bình luận đã được duyệt và hiển thị công khai.",
    allowedCurrentStatuses: ["pending_review"],
  },
  hide: {
    nextVisibilityStatus: "hidden",
    auditAction: "comment.hidden",
    successMessage: "Bình luận đã được ẩn khỏi bề mặt công khai.",
    allowedCurrentStatuses: ["pending_review", "published", "restored"],
  },
  restore: {
    nextVisibilityStatus: "restored",
    auditAction: "comment.restored",
    successMessage: "Bình luận đã được khôi phục hiển thị.",
    allowedCurrentStatuses: ["hidden"],
  },
};

function getDecisionConfig(decision: ModerationDecisionValue) {
  if (decision === "reject") {
    throw new AppError("BAD_REQUEST", "Luồng từ chối riêng chưa được mở cho endpoint này.");
  }

  return decisionConfigByValue[decision];
}

export function applyModerationDecision(input: ApplyModerationDecisionInput) {
  const moderatorId = assertModeratorAccess(input.actorId);
  const comment = getPublicCommentById(input.commentId);

  if (!comment) {
    throw new AppError("NOT_FOUND", "Không tìm thấy bình luận cần kiểm duyệt.");
  }

  const config = getDecisionConfig(input.decision);

  if (!config.allowedCurrentStatuses.includes(comment.visibilityStatus)) {
    throw new AppError("CONFLICT", "Trạng thái bình luận hiện tại không phù hợp với quyết định này.", {
      commentId: comment.id,
      visibilityStatus: comment.visibilityStatus,
    });
  }

  const now = new Date().toISOString();
  const reasonDetail = input.reasonDetail?.trim() ? input.reasonDetail.trim() : null;

  withTransaction(() => {
    updatePublicCommentVisibility(comment.id, config.nextVisibilityStatus, now);
    insertModerationDecision({
      id: randomUUID(),
      commentId: comment.id,
      moderatorId,
      decision: input.decision,
      reasonCode: input.reasonCode,
      reasonDetail,
      createdAt: now,
    });
    writeModerationAuditEvent({
      actorId: moderatorId,
      action: config.auditAction,
      commentId: comment.id,
      metadata: {
        previousVisibilityStatus: comment.visibilityStatus,
        nextVisibilityStatus: config.nextVisibilityStatus,
        reasonCode: input.reasonCode,
      },
    });
  });

  return {
    statusCode: 200,
    body: {
      id: comment.id,
      visibilityStatus: config.nextVisibilityStatus,
      message: config.successMessage,
    },
  };
}
