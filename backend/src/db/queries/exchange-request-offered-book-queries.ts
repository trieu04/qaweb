import { getDatabase } from "../connection.js";

export function insertExchangeRequestOfferedBooks(requestId: string, bookIds: string[], createdAt: string) {
  const statement = getDatabase().prepare(
    `INSERT INTO exchange_request_offered_books (request_id, book_id, created_at)
     VALUES (?, ?, ?)`
  );

  for (const bookId of bookIds) {
    statement.run(requestId, bookId, createdAt);
  }
}
