import { describe, expect, it } from "vitest";

import { getDatabase } from "../../src/db/connection.js";
import { injectJson } from "../contract/helpers/http-client.js";

function seedMemberActor() {
  const db = getDatabase();

  db.prepare(
    `INSERT INTO user_profiles (
      id, display_name, location_label, trust_badges_json, online_status, age_verification_state, is_active
    ) VALUES (?, ?, ?, '[]', 'online', 'verified', 1)`
  ).run("member-1", "Phạm Minh", "Quận 5, TP. Hồ Chí Minh");
}

describe("listings management integration", () => {
  it("creates a deterministic title-anchor fallback suggestion and reuses it on later requests", async () => {
    const firstResponse = await injectJson({
      method: "POST",
      url: "/api/listings/suggestions",
      payload: { title: "Cuốn sách chưa có dữ liệu" },
    });

    const secondResponse = await injectJson({
      method: "POST",
      url: "/api/listings/suggestions",
      payload: { title: "Cuốn sách chưa có dữ liệu" },
    });

    expect(firstResponse.statusCode).toBe(200);
    expect(secondResponse.statusCode).toBe(200);
    expect(secondResponse.json()).toEqual(firstResponse.json());

    const storedRows = getDatabase()
      .prepare(`SELECT id, confidence_label, cover_image_url FROM book_cover_suggestions WHERE source_title = ?`)
      .all("Cuốn sách chưa có dữ liệu") as Array<{
        id: string;
        confidence_label: string;
        cover_image_url: string | null;
      }>;

    expect(storedRows).toHaveLength(1);
    expect(storedRows[0]).toMatchObject({
      id: expect.stringContaining("suggestion-title-anchor-"),
      confidence_label: "low",
      cover_image_url: null,
    });
  });

  it("persists a restricted listing, age policy, audit event, and member list read", async () => {
    seedMemberActor();

    const createResponse = await injectJson({
      method: "POST",
      url: "/api/my/listings",
      headers: { "x-actor-id": "member-1" },
      payload: {
        title: "Flowers in the Attic",
        photoImageUrls: ["https://cdn.example.com/photos/flowers-1.jpg"],
        visibilityLabel: "restricted_18_plus",
      },
    });

    expect(createResponse.statusCode).toBe(201);

    const createdListing = createResponse.json() as {
      id: string;
      title: string;
      visibilityLabel: "restricted_18_plus";
      availabilityStatus: "active";
      updatedAt: string;
    };

    const storedListing = getDatabase()
      .prepare(
        `SELECT title, author, genre, condition, visibility_label, posting_status, photo_guidance_shown_at
         FROM book_listings WHERE id = ?`
      )
      .get(createdListing.id) as {
        title: string;
        author: string;
        genre: string;
        condition: string;
        visibility_label: string;
        posting_status: string;
        photo_guidance_shown_at: string | null;
      };

    expect(storedListing).toMatchObject({
      title: "Flowers in the Attic",
      author: "Chưa rõ tác giả",
      genre: "Chưa phân loại",
      condition: "good",
      visibility_label: "restricted_18_plus",
      posting_status: "active",
    });
    expect(storedListing.photo_guidance_shown_at).toEqual(expect.any(String));

    const agePolicy = getDatabase()
      .prepare(
        `SELECT resource_type, resource_id, restriction_label, policy_version
         FROM age_visibility_policies WHERE resource_id = ?`
      )
      .get(createdListing.id) as {
        resource_type: string;
        resource_id: string;
        restriction_label: string;
        policy_version: string;
      };

    expect(agePolicy).toMatchObject({
      resource_type: "listing",
      resource_id: createdListing.id,
      restriction_label: "restricted_18_plus",
      policy_version: "2026-04-14",
    });

    const auditEvent = getDatabase()
      .prepare(
        `SELECT actor_id, action, resource_type, resource_id, metadata_json
         FROM audit_events WHERE resource_id = ?`
      )
      .get(createdListing.id) as {
        actor_id: string;
        action: string;
        resource_type: string;
        resource_id: string;
        metadata_json: string;
      };

    expect(auditEvent.actor_id).toBe("member-1");
    expect(auditEvent.action).toBe("listing.created");
    expect(auditEvent.resource_type).toBe("listing");
    expect(auditEvent.resource_id).toBe(createdListing.id);
    expect(JSON.parse(auditEvent.metadata_json)).toMatchObject({
      visibilityLabel: "restricted_18_plus",
      photoCount: 1,
    });

    const listResponse = await injectJson({
      method: "GET",
      url: "/api/my/listings?status=active",
      headers: { "x-actor-id": "member-1" },
    });

    expect(listResponse.statusCode).toBe(200);
    expect(listResponse.json()).toMatchObject({
      items: [
        {
          id: createdListing.id,
          title: "Flowers in the Attic",
          visibilityLabel: "restricted_18_plus",
          availabilityStatus: "active",
        },
      ],
    });
  });
});
