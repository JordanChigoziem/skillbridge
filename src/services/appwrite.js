import { Client, Account, Databases, Storage } from "appwrite";

const client = new Client();

client
  .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT)
  .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID);

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

export default client;
export const DATABASE_ID = "skillbridge-db";
export const USERS_TABLE_ID = "collection1";
export const SKILLS_TABLE_ID = "skills";
export const CONVERSATIONS_TABLE_ID = "conversations";
export const MESSAGES_TABLE_ID = "messages";
export const NOTIFICATIONS_TABLE_ID = "notifications";
export const BOOKMARKS_TABLE_ID = "bookmarks";
export const AVATARS_BUCKET_ID = "profile-images";
export const REVIEWS_TABLE_ID = "reviews";
export const COMMENTS_TABLE_ID = "comments";
