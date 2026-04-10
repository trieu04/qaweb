import { getDatabase } from "../connection.js";

export type ChatMessageInsert = {
  id: string;
  threadId: string;
  senderId: string;
  body: string;
  sentAt: string;
  deliveryState: "sent";
  clientMessageKey: string | null;
};

export function insertChatMessage(input: ChatMessageInsert) {
  getDatabase()
    .prepare(
      `INSERT INTO chat_messages (id, thread_id, sender_id, body, sent_at, delivery_state, client_message_key)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(input.id, input.threadId, input.senderId, input.body, input.sentAt, input.deliveryState, input.clientMessageKey);
}

export function listChatMessages(threadId: string) {
  const rows = getDatabase()
    .prepare(
      `SELECT id, thread_id, sender_id, body, sent_at, delivery_state, client_message_key
       FROM chat_messages
       WHERE thread_id = ?
       ORDER BY sent_at ASC, id ASC`
    )
    .all(threadId) as Array<{
      id: string;
      thread_id: string;
      sender_id: string;
      body: string;
      sent_at: string;
      delivery_state: "sent" | "read" | "failed";
      client_message_key: string | null;
    }>;

  return rows.map((row) => ({
    id: row.id,
    threadId: row.thread_id,
    senderId: row.sender_id,
    body: row.body,
    sentAt: row.sent_at,
    deliveryState: row.delivery_state,
    clientMessageKey: row.client_message_key,
  }));
}

export function getChatMessageByClientKey(threadId: string, senderId: string, clientMessageKey: string) {
  const row = getDatabase()
    .prepare(
      `SELECT id, thread_id, sender_id, body, sent_at, delivery_state, client_message_key
       FROM chat_messages
       WHERE thread_id = ? AND sender_id = ? AND client_message_key = ?`
    )
    .get(threadId, senderId, clientMessageKey) as
    | {
        id: string;
        thread_id: string;
        sender_id: string;
        body: string;
        sent_at: string;
        delivery_state: "sent" | "read" | "failed";
        client_message_key: string | null;
      }
    | undefined;

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    threadId: row.thread_id,
    senderId: row.sender_id,
    body: row.body,
    sentAt: row.sent_at,
    deliveryState: row.delivery_state,
    clientMessageKey: row.client_message_key,
  };
}
