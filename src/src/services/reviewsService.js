import client, { databases, DATABASE_ID } from "./appwrite";
import { ID, Query } from "appwrite";
import { setSkillRating } from "./skillsService";

export const REVIEWS_TABLE_ID = "reviews";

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

export async function getReviewsForSkill(skillId) {
  const reviews = await listAllDocuments(REVIEWS_TABLE_ID, [Query.equal("skillId", skillId)]);
  return reviews.sort((a, b) => new Date(b.$createdAt) - new Date(a.$createdAt));
}

export async function hasUserReviewedSkill(skillId, reviewerId) {
  const reviews = await listAllDocuments(REVIEWS_TABLE_ID, [
    Query.equal("skillId", skillId),
    Query.equal("reviewerId", reviewerId),
  ]);
  return reviews.length > 0;
}

// Submits a star rating + optional comment for a skill, then recomputes and
// writes back the skill's aggregate rating so every part of the app that
// reads skill.rating (Recommended Tutors, Browse Skills sort, category
// cards, etc.) reflects the new average immediately.
export async function submitReview({ skillId, revieweeId, reviewerId, rating, comment }) {
  if (!rating || rating < 1 || rating > 5) {
    throw new Error("Rating must be between 1 and 5 stars.");
  }
  if (reviewerId === revieweeId) {
    throw new Error("You can't review your own skill.");
  }

  const alreadyReviewed = await hasUserReviewedSkill(skillId, reviewerId);
  if (alreadyReviewed) {
    throw new Error("You've already reviewed this skill.");
  }

  await databases.createDocument(DATABASE_ID, REVIEWS_TABLE_ID, ID.unique(), {
    skillId,
    revieweeId,
    reviewerId,
    rating,
    comment: comment || "",
  });

  const allReviews = await getReviewsForSkill(skillId);
  const average = allReviews.reduce((sum, r) => sum + Number(r.rating), 0) / allReviews.length;

  await setSkillRating(skillId, Math.round(average * 10) / 10, allReviews.length);

  return { average, count: allReviews.length };
}

export function subscribeToReviews(skillId, callback) {
  return client.subscribe(
    `databases.${DATABASE_ID}.collections.${REVIEWS_TABLE_ID}.documents`,
    (response) => {
      if (response.payload?.skillId === skillId) {
        callback(response);
      }
    }
  );
}
