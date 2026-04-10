import { getDatabase } from "../connection.js";

export function updateBookListingReservation(bookIds: string[], status: "pending" | "exchanged", requestId: string | null, updatedAt: string) {
  const statement = getDatabase().prepare(
    `UPDATE book_listings
     SET availability_status = ?, reserved_by_request_id = ?, updated_at = ?
     WHERE id = ?`
  );

  for (const bookId of bookIds) {
    statement.run(status, requestId, updatedAt, bookId);
  }
}
