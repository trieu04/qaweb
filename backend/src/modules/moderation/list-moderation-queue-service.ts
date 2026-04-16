import { getActorModerationRole, listModerationQueue } from "../../db/queries/moderation-queries.js";
import { AppError } from "../../lib/errors.js";

import type { PublicCommentVisibilityStatus } from "./types.js";

export function assertModeratorAccess(actorId: string | null) {
  if (!actorId) {
    throw new AppError("UNAUTHORIZED", "Bạn cần đăng nhập để xem hàng chờ kiểm duyệt.");
  }

  const role = getActorModerationRole(actorId);

  if (role !== "admin" && role !== "moderator") {
    throw new AppError("FORBIDDEN", "Bạn không có quyền thực hiện thao tác kiểm duyệt.");
  }

  return actorId;
}

export function getModerationQueue(actorId: string | null, status: PublicCommentVisibilityStatus = "pending_review") {
  assertModeratorAccess(actorId);

  return {
    items: listModerationQueue(status),
  };
}
