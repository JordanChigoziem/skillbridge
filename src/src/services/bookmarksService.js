import client, { databases, DATABASE_ID } from "./appwrite";
import { ID, Query } from "appwrite";

export const BOOKMARKS_TABLE_ID = "bookmarks";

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

export async function getBookmarks(ownerId) {
  return await listAllDocuments(BOOKMARKS_TABLE_ID, [Query.equal("ownerId", ownerId)]);
}

export async function addBookmark(ownerId, skillId) {
  return await databases.createDocument(DATABASE_ID, BOOKMARKS_TABLE_ID, ID.unique(), {
    ownerId,
    skillId,
  });
}

export async function removeBookmark(bookmarkDocId) {
  return await databases.deleteDocument(DATABASE_ID, BOOKMARKS_TABLE_ID, bookmarkDocId);
}

export function subscribeToBookmarks(ownerId, callback) {
  return client.subscribe(
    `databases.${DATABASE_ID}.collections.${BOOKMARKS_TABLE_ID}.documents`,
    (response) => {
      if (response.payload?.ownerId === ownerId) {
        callback(response);
      }
    }
  );
}
