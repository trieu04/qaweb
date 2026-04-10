import { getDatabase } from "../connection.js";

export function listChatThreadsForActor(actorId: string) {
  const rows = getDatabase()
    .prepare(
      `SELECT id, exchange_request_id, participant_ids_json, context_label, unread_count_by_user_json, last_message_at, created_at
       FROM chat_threads
       ORDER BY COALESCE(last_message_at, created_at) DESC, id ASC`
    )
    .all() as Array<{
      id: string;
      exchange_request_id: string;
      participant_ids_json: string;
      context_label: string;
      unread_count_by_user_json: string;
      last_message_at: string | null;
      created_at: string;
    }>;

  return rows
    .map((row) => ({
      id: row.id,
      exchangeRequestId: row.exchange_request_id,
      participantIds: JSON.parse(row.participant_ids_json) as string[],
      contextLabel: row.context_label,
      unreadCountByUser: JSON.parse(row.unread_count_by_user_json) as Record<string, number>,
      lastMessageAt: row.last_message_at,
      createdAt: row.created_at,
    }))
    .filter((row) => row.participantIds.includes(actorId));
}

export function getChatThread(threadId: string) {
  const row = getDatabase()
    .prepare(
      `SELECT id, exchange_request_id, participant_ids_json, context_label, unread_count_by_user_json, last_message_at, created_at
       FROM chat_threads
       WHERE id = ?`
    )
    .get(threadId) as
    | {
        id: string;
        exchange_request_id: string;
        participant_ids_json: string;
        context_label: string;
        unread_count_by_user_json: string;
        last_message_at: string | null;
        created_at: string;
      }
    | undefined;

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    exchangeRequestId: row.exchange_request_id,
    participantIds: JSON.parse(row.participant_ids_json) as string[],
    contextLabel: row.context_label,
    unreadCountByUser: JSON.parse(row.unread_count_by_user_json) as Record<string, number>,
    lastMessageAt: row.last_message_at,
    createdAt: row.created_at,
  };
}

export function touchChatThread(threadId: string, sentAt: string) {
  getDatabase()
    .prepare(`UPDATE chat_threads SET last_message_at = ? WHERE id = ?`)
    .run(sentAt, threadId);
}
