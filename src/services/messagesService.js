import client, { databases, DATABASE_ID } from "./appwrite";
import { ID, Query } from "appwrite";

export const CONVERSATIONS_TABLE_ID = "conversations";
export const MESSAGES_TABLE_ID = "messages";

async function listAllDocuments(collectionId, queries = []) {
  const pageSize = 100;
  let offset = 0;
  let all = [];

  while (true) {
    const res = await databases.listDocuments(DATABASE_ID, collectionId, [
      ...queries,
      Query.limit(pageSize),
      Query.offset(offset),
    ]);
    all = all.concat(res.documents);
    if (res.documents.length < pageSize) break;
    offset += pageSize;
  }

  return all;
}

export async function getOrCreateConversation(userId, otherUserId) {
  if (!userId || !otherUserId) {
    throw new Error("Missing user IDs — cannot start a conversation.");
  }
  if (userId === otherUserId) {
    throw new Error("You can't start a conversation with yourself.");
  }

  const mine = await listAllDocuments(CONVERSATIONS_TABLE_ID, [
    Query.contains("participants", [userId]),
  ]);

  const found = mine.find(
    (c) =>
      Array.isArray(c.participants) &&
      c.participants.includes(userId) &&
      c.participants.includes(otherUserId)
  );

  if (found) return found;

  return await databases.createDocument(DATABASE_ID, CONVERSATIONS_TABLE_ID, ID.unique(), {
    participants: [userId, otherUserId],
    lastMessage: "",
    lastMessageAt: new Date().toISOString(),
  });
}

export async function getConversationsForUser(userId) {
  const conversations = await listAllDocuments(CONVERSATIONS_TABLE_ID, [
    Query.contains("participants", [userId]),
  ]);
  return conversations.sort(
    (a, b) => new Date(b.lastMessageAt || b.$createdAt) - new Date(a.lastMessageAt || a.$createdAt)
  );
}

export async function getMessages(conversationId) {
  return await listAllDocuments(MESSAGES_TABLE_ID, [
    Query.equal("conversationId", conversationId),
    Query.orderAsc("$createdAt"),
  ]);
}

export async function sendMessage(conversationId, senderId, text) {
  const message = await databases.createDocument(DATABASE_ID, MESSAGES_TABLE_ID, ID.unique(), {
    conversationId,
    senderId,
    text,
    seen: false,
  });

  await databases.updateDocument(DATABASE_ID, CONVERSATIONS_TABLE_ID, conversationId, {
    lastMessage: text,
    lastMessageAt: new Date().toISOString(),
  });

  return message;
}

export async function markMessagesSeen(messages, currentUserId) {
  const unseen = messages.filter((m) => m.senderId !== currentUserId && !m.seen);
  await Promise.all(
    unseen.map((m) =>
      databases.updateDocument(DATABASE_ID, MESSAGES_TABLE_ID, m.$id, { seen: true }).catch((err) => {
        console.error("Failed to mark message seen — check that recipients have update permission on the messages collection:", err);
      })
    )
  );
}

export async function getUnreadMessageCount(userId) {
  const conversations = await getConversationsForUser(userId);
  const counts = await Promise.all(
    conversations.map(async (c) => {
      const msgs = await listAllDocuments(MESSAGES_TABLE_ID, [
        Query.equal("conversationId", c.$id),
        Query.equal("seen", false),
      ]);
      return msgs.filter((m) => m.senderId !== userId).length;
    })
  );
  return counts.reduce((sum, n) => sum + n, 0);
}

export function subscribeToMessages(conversationId, callback) {
  return client.subscribe(
    `databases.${DATABASE_ID}.collections.${MESSAGES_TABLE_ID}.documents`,
    (response) => {
      if (response.payload?.conversationId === conversationId) {
        callback(response);
      }
    }
  );
}

export function subscribeToConversations(userId, callback) {
  return client.subscribe(
    `databases.${DATABASE_ID}.collections.${CONVERSATIONS_TABLE_ID}.documents`,
    (response) => {
      if (response.payload?.participants?.includes(userId)) {
        callback(response);
      }
    }
  );
}
