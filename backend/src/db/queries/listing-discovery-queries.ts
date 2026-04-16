import { getDatabase } from "../connection.js";

export type ListingDiscoveryRow = {
  id: string;
  title: string;
  author: string;
  genre: string;
  condition: string;
  coverImageUrl: string | null;
  description: string | null;
  visibilityLabel: "public" | "restricted_18_plus";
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
         author,
         genre,
         condition,
         cover_image_url,
         description,
         visibility_label,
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
      author: string;
      genre: string;
      condition: string;
      cover_image_url: string | null;
      description: string | null;
      visibility_label: "public" | "restricted_18_plus";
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
        author: row.author,
        genre: row.genre,
        condition: row.condition,
        coverImageUrl: row.cover_image_url,
        description: row.description,
        visibilityLabel: row.visibility_label,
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

export function getBookListingById(listingId: string) {
  const row = getDatabase()
    .prepare(
      `SELECT
         l.id,
         l.title,
         l.author,
         l.genre,
         l.condition,
         l.cover_image_url,
         l.description,
         l.visibility_label,
         l.owner_id,
         l.owner_area_label,
         l.owner_latitude_approx,
         l.owner_longitude_approx,
         l.rating_snapshot,
         l.availability_status,
         l.updated_at,
         u.display_name,
         u.avatar_url,
         u.location_label,
         u.rating_average,
         u.rating_count,
         u.completed_exchange_count,
         u.trust_badges_json,
         u.online_status
       FROM book_listings l
       JOIN user_profiles u ON u.id = l.owner_id
       WHERE l.id = ?`
    )
    .get(listingId) as
    | {
        id: string;
        title: string;
        author: string;
        genre: string;
        condition: string;
        cover_image_url: string | null;
        description: string | null;
        visibility_label: "public" | "restricted_18_plus";
        owner_id: string;
        owner_area_label: string | null;
        owner_latitude_approx: number | null;
        owner_longitude_approx: number | null;
        rating_snapshot: number;
        availability_status: string;
        updated_at: string;
        display_name: string;
        avatar_url: string | null;
        location_label: string | null;
        rating_average: number;
        rating_count: number;
        completed_exchange_count: number;
        trust_badges_json: string;
        online_status: string;
      }
    | undefined;

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    title: row.title,
    author: row.author,
    genre: row.genre,
    condition: row.condition,
    coverImageUrl: row.cover_image_url,
    description: row.description,
    visibilityLabel: row.visibility_label,
    ownerId: row.owner_id,
    ownerAreaLabel: row.owner_area_label,
    ownerLatitudeApprox: row.owner_latitude_approx,
    ownerLongitudeApprox: row.owner_longitude_approx,
    ratingSnapshot: row.rating_snapshot,
    availabilityStatus: row.availability_status,
    updatedAt: row.updated_at,
    owner: {
      id: row.owner_id,
      displayName: row.display_name,
      avatarUrl: row.avatar_url,
      locationLabel: row.location_label,
      ratingAverage: row.rating_average,
      ratingCount: row.rating_count,
      completedExchangeCount: row.completed_exchange_count,
      trustBadges: JSON.parse(row.trust_badges_json) as string[],
      onlineStatus: row.online_status,
    },
  };
}
