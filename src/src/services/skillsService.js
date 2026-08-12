import { databases, DATABASE_ID } from "./appwrite";
import { ID, Query } from "appwrite";

export const SKILLS_TABLE_ID = "skills";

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

export async function createSkill(data) {
  return await databases.createDocument(DATABASE_ID, SKILLS_TABLE_ID, ID.unique(), data);
}

export async function getSkillsByUser(userId) {
  return await listAllDocuments(SKILLS_TABLE_ID, [Query.equal("ownerId", userId)]);
}

export async function deleteSkill(id) {
  return await databases.deleteDocument(DATABASE_ID, SKILLS_TABLE_ID, id);
}

export async function updateSkillStatus(skillId, status) {
  return await databases.updateDocument(DATABASE_ID, SKILLS_TABLE_ID, skillId, { status });
}

export async function updateSkill(skillId, data) {
  return await databases.updateDocument(DATABASE_ID, SKILLS_TABLE_ID, skillId, data);
}

export async function incrementSkillViews(skillId, currentViews = 0) {
  return await databases.updateDocument(DATABASE_ID, SKILLS_TABLE_ID, skillId, {
    views: (currentViews || 0) + 1,
  });
}

export async function incrementSkillInquiries(skillId, currentInquiries = 0) {
  return await databases.updateDocument(DATABASE_ID, SKILLS_TABLE_ID, skillId, {
    inquiries: (currentInquiries || 0) + 1,
  });
}

// Directly sets a skill's stored rating (used by reviewsService after a new
// review is submitted, so every part of the app that reads skill.rating
// stays in sync without needing to re-aggregate reviews on every read).
export async function setSkillRating(skillId, rating, ratingCount) {
  return await databases.updateDocument(DATABASE_ID, SKILLS_TABLE_ID, skillId, {
    rating,
    ratingCount,
  });
}

export async function getCategoryCounts() {
  const documents = await listAllDocuments(SKILLS_TABLE_ID);
  const counts = {};
  documents.forEach((skill) => {
    counts[skill.category] = (counts[skill.category] || 0) + 1;
  });
  return counts;
}

export async function getSkillById(skillId) {
  try {
    return await databases.getDocument(DATABASE_ID, SKILLS_TABLE_ID, skillId);
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function getAllSkills() {
  return await listAllDocuments(SKILLS_TABLE_ID, [Query.orderDesc("$createdAt")]);
}

// Users who chose "Offer a Skill" when posting, ranked by rating.
export async function getRecommendedTutors(limit = 3) {
  const offeredSkills = await listAllDocuments(SKILLS_TABLE_ID, [Query.equal("type", "offer")]);

  const bestSkillByOwner = {};
  offeredSkills.forEach((skill) => {
    if (skill.status && skill.status !== "Active") return;
    const current = bestSkillByOwner[skill.ownerId];
    const rating = Number(skill.rating) || 0;
    if (!current || rating > (Number(current.rating) || 0)) {
      bestSkillByOwner[skill.ownerId] = skill;
    }
  });

  return Object.values(bestSkillByOwner)
    .sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0))
    .slice(0, limit);
}

// Real "trending" skills — ranked by actual engagement (views + inquiries),
// not a hardcoded/fake list. Used to fix the Right Sidebar's Trending panel.
export async function getTrendingSkills(limit = 5) {
  const activeSkills = await listAllDocuments(SKILLS_TABLE_ID, [
    Query.equal("status", "Active"),
  ]);

  return activeSkills
    .map((skill) => ({
      ...skill,
      _score: (Number(skill.views) || 0) + (Number(skill.inquiries) || 0) * 3,
    }))
    .sort((a, b) => b._score - a._score)
    .slice(0, limit);
}
