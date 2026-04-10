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
