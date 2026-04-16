import { getDatabase } from "../connection.js";

import type {
  ModerationDecisionRecord,
  ModerationQueueItem,
  ModerationRole,
  PublicCommentRecord,
  PublicCommentVisibilityStatus,
} from "../../modules/moderation/types.js";

type PublicCommentRow = {
  id: string;
  surface_type: PublicCommentRecord["surfaceType"];
  surface_id: string;
  listing_id: string | null;
  author_id: string;
  body: string;
  visibility_status: PublicCommentVisibilityStatus;
  risk_source: PublicCommentRecord["riskSource"];
  submitted_at: string;
  updated_at: string;
};

function mapPublicComment(row: PublicCommentRow): PublicCommentRecord {
  return {
    id: row.id,
    surfaceType: row.surface_type,
    surfaceId: row.surface_id,
    listingId: row.listing_id,
    authorId: row.author_id,
    body: row.body,
    visibilityStatus: row.visibility_status,
    riskSource: row.risk_source,
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at,
  };
}

function mapModerationDecision(row: {
  id: string;
  comment_id: string;
  moderator_id: string;
  decision: ModerationDecisionRecord["decision"];
  reason_code: string;
  reason_detail: string | null;
  created_at: string;
}): ModerationDecisionRecord {
  return {
    id: row.id,
    commentId: row.comment_id,
    moderatorId: row.moderator_id,
    decision: row.decision,
    reasonCode: row.reason_code,
    reasonDetail: row.reason_detail,
    createdAt: row.created_at,
  };
}

export function insertPublicComment(input: PublicCommentRecord) {
  getDatabase()
    .prepare(
      `INSERT INTO public_comments (
        id, surface_type, surface_id, listing_id, author_id, body, visibility_status, risk_source, submitted_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.id,
      input.surfaceType,
      input.surfaceId,
      input.listingId,
      input.authorId,
      input.body,
      input.visibilityStatus,
      input.riskSource,
      input.submittedAt,
      input.updatedAt
    );
}

export function getPublicCommentById(commentId: string) {
  const row = getDatabase()
    .prepare(
      `SELECT id, surface_type, surface_id, listing_id, author_id, body, visibility_status, risk_source, submitted_at, updated_at
       FROM public_comments
       WHERE id = ?`
    )
    .get(commentId) as PublicCommentRow | undefined;

  if (!row) {
    return null;
  }

  return mapPublicComment(row);
}

export function listPublicCommentsBySurface(
  surfaceType: PublicCommentRecord["surfaceType"],
  surfaceId: string,
  options?: { includeHidden?: boolean }
) {
  const values: string[] = [surfaceType, surfaceId];
  const visibilityClause = options?.includeHidden
    ? ""
    : " AND visibility_status IN ('published', 'restored')";

  const rows = getDatabase()
    .prepare(
      `SELECT id, surface_type, surface_id, listing_id, author_id, body, visibility_status, risk_source, submitted_at, updated_at
       FROM public_comments
       WHERE surface_type = ? AND surface_id = ?${visibilityClause}
       ORDER BY submitted_at ASC, id ASC`
    )
    .all(...values) as PublicCommentRow[];

  return rows.map(mapPublicComment);
}

export function updatePublicCommentVisibility(commentId: string, visibilityStatus: PublicCommentVisibilityStatus, updatedAt: string) {
  getDatabase()
    .prepare(`UPDATE public_comments SET visibility_status = ?, updated_at = ? WHERE id = ?`)
    .run(visibilityStatus, updatedAt, commentId);
}

export function insertModerationDecision(input: ModerationDecisionRecord) {
  getDatabase()
    .prepare(
      `INSERT INTO moderation_decisions (
        id, comment_id, moderator_id, decision, reason_code, reason_detail, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(input.id, input.commentId, input.moderatorId, input.decision, input.reasonCode, input.reasonDetail, input.createdAt);
}

export function getLatestModerationDecision(commentId: string) {
  const row = getDatabase()
    .prepare(
      `SELECT id, comment_id, moderator_id, decision, reason_code, reason_detail, created_at
       FROM moderation_decisions
       WHERE comment_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT 1`
    )
    .get(commentId) as
    | {
        id: string;
        comment_id: string;
        moderator_id: string;
        decision: ModerationDecisionRecord["decision"];
        reason_code: string;
        reason_detail: string | null;
        created_at: string;
      }
    | undefined;

  if (!row) {
    return null;
  }

  return mapModerationDecision(row);
}

export function listModerationQueue(status: PublicCommentVisibilityStatus = "pending_review"): ModerationQueueItem[] {
  const rows = getDatabase()
    .prepare(
      `SELECT
         c.id,
         c.surface_type,
         c.surface_id,
         c.listing_id,
         c.body,
         c.visibility_status,
         c.risk_source,
         c.submitted_at,
         c.updated_at,
         u.id AS author_id,
         u.display_name,
         u.role AS author_role,
         d.id AS decision_id,
         d.comment_id AS decision_comment_id,
         d.moderator_id AS decision_moderator_id,
         d.decision AS decision_value,
         d.reason_code AS decision_reason_code,
         d.reason_detail AS decision_reason_detail,
         d.created_at AS decision_created_at
       FROM public_comments c
       JOIN user_profiles u ON u.id = c.author_id
       LEFT JOIN moderation_decisions d ON d.id = (
         SELECT d2.id
         FROM moderation_decisions d2
         WHERE d2.comment_id = c.id
         ORDER BY d2.created_at DESC, d2.id DESC
         LIMIT 1
       )
       WHERE c.visibility_status = ?
       ORDER BY c.submitted_at ASC, c.id ASC`
    )
    .all(status) as Array<{
      id: string;
      surface_type: PublicCommentRecord["surfaceType"];
      surface_id: string;
      listing_id: string | null;
      body: string;
      visibility_status: PublicCommentVisibilityStatus;
      risk_source: PublicCommentRecord["riskSource"];
      submitted_at: string;
      updated_at: string;
      author_id: string;
      display_name: string;
      author_role: ModerationRole;
      decision_id: string | null;
      decision_comment_id: string | null;
      decision_moderator_id: string | null;
      decision_value: ModerationDecisionRecord["decision"] | null;
      decision_reason_code: string | null;
      decision_reason_detail: string | null;
      decision_created_at: string | null;
    }>;

  return rows.map((row) => ({
    id: row.id,
    surfaceType: row.surface_type,
    surfaceId: row.surface_id,
    listingId: row.listing_id,
    body: row.body,
    visibilityStatus: row.visibility_status,
    riskSource: row.risk_source,
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at,
    author: {
      id: row.author_id,
      displayName: row.display_name,
      role: row.author_role,
    },
    latestDecision:
      row.decision_id && row.decision_comment_id && row.decision_moderator_id && row.decision_value && row.decision_reason_code && row.decision_created_at
        ? {
            id: row.decision_id,
            commentId: row.decision_comment_id,
            moderatorId: row.decision_moderator_id,
            decision: row.decision_value,
            reasonCode: row.decision_reason_code,
            reasonDetail: row.decision_reason_detail,
            createdAt: row.decision_created_at,
          }
        : null,
  }));
}

export function getActorModerationRole(actorId: string) {
  const row = getDatabase()
    .prepare(`SELECT role FROM user_profiles WHERE id = ? AND is_active = 1`)
    .get(actorId) as { role: ModerationRole } | undefined;

  return row?.role ?? null;
}
