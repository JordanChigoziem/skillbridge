import client, { databases, DATABASE_ID } from "./appwrite";
import { ID, Query } from "appwrite";

export const NOTIFICATIONS_TABLE_ID = "notifications";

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

export async function createNotification({ userId, type, message, link = "" }) {
  return await databases.createDocument(DATABASE_ID, NOTIFICATIONS_TABLE_ID, ID.unique(), {
    userId,
    type,
    message,
    link,
    read: false,
  });
}

export async function getNotifications(userId) {
  const notifications = await listAllDocuments(NOTIFICATIONS_TABLE_ID, [
    Query.equal("userId", userId),
  ]);
  return notifications.sort((a, b) => new Date(b.$createdAt) - new Date(a.$createdAt));
}

// IMPORTANT: this update will fail with a 401 permission error unless the
// `notifications` collection grants UPDATE permission to "Any authenticated
// user" (or at minimum to the userId stored on each document) at the
// COLLECTION level in the Appwrite console. Document-level permissions
// default to only the creator (the sender) being able to write to a
// notification — but it's the *recipient* who needs to mark it as read.
// This is almost certainly why notifications were reverting after reload:
// the "mark as read" write was being silently rejected.
export async function markNotificationRead(id) {
  return await databases.updateDocument(DATABASE_ID, NOTIFICATIONS_TABLE_ID, id, {
    read: true,
  });
}

export async function markAllNotificationsRead(userId) {
  const notifications = await getNotifications(userId);
  const unread = notifications.filter((n) => !n.read);

  const results = await Promise.allSettled(unread.map((n) => markNotificationRead(n.$id)));

  const failures = results.filter((r) => r.status === "rejected");
  if (failures.length > 0) {
    console.error(
      `${failures.length} of ${unread.length} notifications failed to update — this is almost always an Appwrite collection permissions issue (see comment in notificationsService.js).`,
      failures[0].reason
    );
    throw new Error(
      "Notifications couldn't be saved as read. Ask your backend admin to grant update permission on the notifications collection."
    );
  }
}

export function subscribeToNotifications(userId, callback) {
  return client.subscribe(
    `databases.${DATABASE_ID}.collections.${NOTIFICATIONS_TABLE_ID}.documents`,
    (response) => {
      if (response.payload?.userId === userId) {
        callback(response);
      }
    }
  );
}
