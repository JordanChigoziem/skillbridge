import { account, databases, storage, DATABASE_ID, USERS_TABLE_ID, AVATARS_BUCKET_ID } from "./appwrite";
import { ID, Query } from "appwrite";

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

export async function getCurrentUserProfile() {
  try {
    const authUser = await account.get();
    return await getUserProfileByEmail(authUser.email);
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function getUserProfileByEmail(email) {
  try {
    const documents = await listAllDocuments(USERS_TABLE_ID);
    return documents.find((user) => user.email === email) || null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function getUserProfile(ownerId) {
  try {
    const response = await databases.listDocuments(DATABASE_ID, USERS_TABLE_ID, [
      Query.equal("ownerId", ownerId),
    ]);
    return response.documents[0] || null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function getAllUsers() {
  try {
    return await listAllDocuments(USERS_TABLE_ID);
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function updateUserProfile(profileDocId, data) {
  return await databases.updateDocument(DATABASE_ID, USERS_TABLE_ID, profileDocId, data);
}

export async function uploadAvatar(file) {
  const uploaded = await storage.createFile(AVATARS_BUCKET_ID, ID.unique(), file);
  const url = storage.getFileView(AVATARS_BUCKET_ID, uploaded.$id);
  return url.toString();
}
