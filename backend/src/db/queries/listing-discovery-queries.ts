import { getDatabase } from "../connection.js";

export type ListingDiscoveryRow = {
  id: string;
  title: string;
  ownerId: string;
  ownerAreaLabel: string | null;
  ownerLatitudeApprox: number | null;
  ownerLongitudeApprox: number | null;
  ratingSnapshot: number;
  availabilityStatus: string;
  updatedAt: string;
};

export function listAvailableBookListings(filters: {
  query?: string;
  genre?: string;
  condition?: string;
}) {
  const clauses = ["availability_status = 'available'"];
  const values: Array<string> = [];

  if (filters.query && filters.query.trim().length > 0) {
    clauses.push("(LOWER(title) LIKE ? OR LOWER(author) LIKE ?)");
    const queryValue = `%${filters.query.trim().toLowerCase()}%`;
    values.push(queryValue, queryValue);
  }

  if (filters.genre && filters.genre.trim().length > 0) {
    clauses.push("genre = ?");
    values.push(filters.genre.trim());
  }

  if (filters.condition && filters.condition.trim().length > 0) {
    clauses.push("condition = ?");
    values.push(filters.condition.trim());
  }

  const rows = getDatabase()
    .prepare(
      `SELECT
         id,
         title,
         owner_id,
         owner_area_label,
         owner_latitude_approx,
         owner_longitude_approx,
         rating_snapshot,
         availability_status,
         updated_at
       FROM book_listings
       WHERE ${clauses.join(" AND ")}
       ORDER BY updated_at DESC, id ASC`
    )
    .all(...values) as Array<{
      id: string;
      title: string;
      owner_id: string;
      owner_area_label: string | null;
      owner_latitude_approx: number | null;
      owner_longitude_approx: number | null;
      rating_snapshot: number;
      availability_status: string;
      updated_at: string;
    }>;

  return rows.map(
    (row) =>
      ({
        id: row.id,
        title: row.title,
        ownerId: row.owner_id,
        ownerAreaLabel: row.owner_area_label,
        ownerLatitudeApprox: row.owner_latitude_approx,
        ownerLongitudeApprox: row.owner_longitude_approx,
        ratingSnapshot: row.rating_snapshot,
        availabilityStatus: row.availability_status,
        updatedAt: row.updated_at,
      }) satisfies ListingDiscoveryRow
  );
}
