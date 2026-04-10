import { AppError } from "../../lib/errors.js";
import { parseWithSchema, vietnameseTextSchema } from "../../lib/validation.js";
import { upsertDiscoveryLocationPreference } from "../../db/queries/discovery-location-queries.js";
import { getDatabase } from "../../db/connection.js";
import { z } from "zod";

const discoveryLocationSchema = z
  .object({
    source: z.enum(["browser-geolocation", "manual-area"]),
    areaLabel: vietnameseTextSchema.max(120, "Khu vực không được vượt quá 120 ký tự."),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
  })
  .superRefine((value, context) => {
    if (value.source === "browser-geolocation" && (value.latitude === undefined || value.longitude === undefined)) {
      context.addIssue({
        code: "custom",
        message: "Cần cung cấp tọa độ vị trí hiện tại.",
        path: ["latitude"],
      });
    }
  });

export function saveDiscoveryLocationPreference(actorId: string | null, payload: unknown) {
  if (!actorId) {
    throw new AppError("UNAUTHORIZED", "Bạn cần đăng nhập để lưu vị trí khám phá.");
  }

  const member = getDatabase()
    .prepare(`SELECT id FROM user_profiles WHERE id = ? AND is_active = 1`)
    .get(actorId) as { id: string } | undefined;

  if (!member) {
    throw new AppError("UNAUTHORIZED", "Không tìm thấy thành viên hiện tại.");
  }

  const parsed = parseWithSchema(discoveryLocationSchema, payload);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 60 * 60 * 1000);

  upsertDiscoveryLocationPreference({
    memberId: actorId,
    source: parsed.source,
    areaLabel: parsed.areaLabel,
    latitudeApprox: parsed.latitude ?? null,
    longitudeApprox: parsed.longitude ?? null,
    capturedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
  });

  return {
    source: parsed.source,
    areaLabel: parsed.areaLabel,
    expiresAt: expiresAt.toISOString(),
  };
}
