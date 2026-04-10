import { resetDatabase, getDatabase } from "../connection.js";

export function seedBookflowFixtureData() {
  resetDatabase();
  const db = getDatabase();
  const now = new Date().toISOString();

  const users = [
    ["user-1", "Nguyễn An", "Quận 1, TP. Hồ Chí Minh"],
    ["user-2", "Lê Bình", "Quận 3, TP. Hồ Chí Minh"],
    ["user-3", "Trần Chi", "Thủ Đức, TP. Hồ Chí Minh"],
    ["user-4", "Phạm Dung", "Quận 7, TP. Hồ Chí Minh"],
  ] as const;

  for (const [id, name, location] of users) {
    db.prepare(
      `INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, is_active)
       VALUES (?, ?, ?, '[]', 'online', 1)`
    ).run(id, name, location);
  }

  const insertListing = db.prepare(
    `INSERT INTO book_listings (
      id, title, author, genre, condition, description, owner_id,
      owner_area_label, owner_latitude_approx, owner_longitude_approx,
      rating_snapshot, availability_status, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  insertListing.run("listing-1", "Project Hail Mary", "Andy Weir", "Sci-Fi", "good", "", "user-2", "Quận 3", 10.786, 106.687, 4.8, "available", now);
  insertListing.run("listing-2", "Dune", "Frank Herbert", "Sci-Fi", "good", "", "user-1", "Quận 1", 10.776, 106.701, 4.7, "available", now);
  insertListing.run("listing-3", "Norwegian Wood", "Haruki Murakami", "Fiction", "good", "", "user-3", "Thủ Đức", 10.849, 106.772, 4.5, "available", now);
  insertListing.run("listing-4", "Atomic Habits", "James Clear", "Non-fiction", "good", "", "user-4", "Quận 7", 10.729, 106.721, 4.6, "available", now);
}
