import client, { databases, DATABASE_ID } from "./appwrite";
import { ID, Query } from "appwrite";

export const COMMENTS_TABLE_ID = "comments";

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

export async function getCommentsForSkill(skillId) {
  const comments = await listAllDocuments(COMMENTS_TABLE_ID, [Query.equal("skillId", skillId)]);
  return comments.sort((a, b) => new Date(a.$createdAt) - new Date(b.$createdAt));
}

export async function addComment(skillId, authorId, text) {
  if (!text || !text.trim()) {
    throw new Error("Comment can't be empty.");
  }
  return await databases.createDocument(DATABASE_ID, COMMENTS_TABLE_ID, ID.unique(), {
    skillId,
    authorId,
    text: text.trim(),
  });
}

export async function deleteComment(commentId) {
  return await databases.deleteDocument(DATABASE_ID, COMMENTS_TABLE_ID, commentId);
}

export function subscribeToComments(skillId, callback) {
  return client.subscribe(
    `databases.${DATABASE_ID}.collections.${COMMENTS_TABLE_ID}.documents`,
    (response) => {
      if (response.payload?.skillId === skillId) {
        callback(response);
      }
    }
  );
}
