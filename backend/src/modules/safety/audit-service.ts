import { randomUUID } from "node:crypto";

import { getDatabase } from "../../db/connection.js";

type AuditInput = {
  actorId?: string;
  action: string;
  resourceType: string;
  resourceId: string;
  metadata?: Record<string, unknown>;
};

export function writeAuditEvent(input: AuditInput) {
  const db = getDatabase();

  db.prepare(
    `INSERT INTO audit_events (id, actor_id, action, resource_type, resource_id, metadata_json, occurred_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    randomUUID(),
    input.actorId ?? null,
    input.action,
    input.resourceType,
    input.resourceId,
    JSON.stringify(input.metadata ?? {}),
    new Date().toISOString()
  );
}

type ListingAuditInput = {
  actorId?: string;
  action:
    | "listing.created"
    | "listing.updated"
    | "listing.visibility_updated"
    | "listing.moderation_note_added";
  listingId: string;
  metadata?: Record<string, unknown>;
};

type ModerationAuditInput = {
  actorId?: string;
  action:
    | "comment.queued"
    | "comment.approved"
    | "comment.hidden"
    | "comment.rejected"
    | "comment.restored";
  commentId: string;
  metadata?: Record<string, unknown>;
};

type RestrictedViewAuditInput = {
  actorId?: string;
  listingId: string;
  ageEligibilityStatus: string;
  metadata?: Record<string, unknown>;
};

export function writeListingAuditEvent(input: ListingAuditInput) {
  writeAuditEvent({
    ...(input.actorId ? { actorId: input.actorId } : {}),
    action: input.action,
    resourceType: "listing",
    resourceId: input.listingId,
    ...(input.metadata ? { metadata: input.metadata } : {}),
  });
}

export function writeModerationAuditEvent(input: ModerationAuditInput) {
  writeAuditEvent({
    ...(input.actorId ? { actorId: input.actorId } : {}),
    action: input.action,
    resourceType: "public_comment",
    resourceId: input.commentId,
    ...(input.metadata ? { metadata: input.metadata } : {}),
  });
}

export function writeRestrictedViewDeniedAuditEvent(input: RestrictedViewAuditInput) {
  writeAuditEvent({
    ...(input.actorId ? { actorId: input.actorId } : {}),
    action: "listing.restricted_view_blocked",
    resourceType: "listing",
    resourceId: input.listingId,
    metadata: {
      ageEligibilityStatus: input.ageEligibilityStatus,
      ...(input.metadata ?? {}),
    },
  });
}
