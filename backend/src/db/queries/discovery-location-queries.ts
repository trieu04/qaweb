import { getDatabase } from "../connection.js";

export type DiscoveryLocationRow = {
  memberId: string;
  source: "browser-geolocation" | "manual-area";
  areaLabel: string;
  latitudeApprox: number | null;
  longitudeApprox: number | null;
  capturedAt: string;
  expiresAt: string;
};

export function upsertDiscoveryLocationPreference(input: DiscoveryLocationRow) {
  getDatabase()
    .prepare(
      `INSERT INTO discovery_location_preferences (
         member_id, source, area_label, latitude_approx, longitude_approx, captured_at, expires_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(member_id)
       DO UPDATE SET
         source = excluded.source,
         area_label = excluded.area_label,
         latitude_approx = excluded.latitude_approx,
         longitude_approx = excluded.longitude_approx,
         captured_at = excluded.captured_at,
         expires_at = excluded.expires_at`
    )
    .run(
      input.memberId,
      input.source,
      input.areaLabel,
      input.latitudeApprox,
      input.longitudeApprox,
      input.capturedAt,
      input.expiresAt
    );
}

export function getActiveDiscoveryLocationPreference(memberId: string, nowIso: string) {
  const row = getDatabase()
    .prepare(
      `SELECT
         member_id,
         source,
         area_label,
         latitude_approx,
         longitude_approx,
         captured_at,
         expires_at
       FROM discovery_location_preferences
       WHERE member_id = ? AND expires_at > ?`
    )
    .get(memberId, nowIso) as
    | {
        member_id: string;
        source: DiscoveryLocationRow["source"];
        area_label: string;
        latitude_approx: number | null;
        longitude_approx: number | null;
        captured_at: string;
        expires_at: string;
      }
    | undefined;

  if (!row) {
    return null;
  }

  return {
    memberId: row.member_id,
    source: row.source,
    areaLabel: row.area_label,
    latitudeApprox: row.latitude_approx,
    longitudeApprox: row.longitude_approx,
    capturedAt: row.captured_at,
    expiresAt: row.expires_at,
  } satisfies DiscoveryLocationRow;
}
