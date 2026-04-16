import { listPostedListingsByOwner } from "../../db/queries/listings-queries.js";
import { AppError } from "../../lib/errors.js";

import type { PostedListingAvailabilityStatus } from "./types.js";

export function listMyListings(input: { actorId: string | null; status?: PostedListingAvailabilityStatus | undefined }) {
  if (!input.actorId) {
    throw new AppError("UNAUTHORIZED", "Bạn cần đăng nhập để xem sách đã đăng.");
  }

  return {
    items: listPostedListingsByOwner(input.actorId, input.status),
  };
}
