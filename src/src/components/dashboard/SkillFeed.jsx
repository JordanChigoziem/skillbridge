import { useEffect, useState } from "react";
import SkillPost from "./SkillPost";
import { getAllSkills, incrementSkillViews } from "../../services/skillsService";
import { getUserProfile } from "../../services/userService";
import client, { DATABASE_ID } from "../../services/appwrite";
import { useBookmarks } from "../../context/BookmarksContext";
import { useToast } from "../common/Toast";

const SKILLS_TABLE_ID = "skills";

function SkillFeed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const { isBookmarked, toggleBookmark } = useBookmarks();

  useEffect(() => {
    loadFeed();

    const unsubscribe = client.subscribe(
      `databases.${DATABASE_ID}.collections.${SKILLS_TABLE_ID}.documents`,
      () => loadFeed()
    );

    return () => unsubscribe();
  }, []);

  async function loadFeed() {
    const skills = await getAllSkills();

    // NOTE: if a post shows "Unknown User" with a generic avatar instead of
    // the real poster's name/photo, the most common cause is that their user
    // profile document is missing its ownerId field (older accounts created
    // before ownerId was added at registration need this backfilled once,
    // manually, in the Appwrite console — see project setup notes).
    const feed = await Promise.all(
      skills.map(async (skill) => {
        const owner = await getUserProfile(skill.ownerId);

        return {
          id: skill.$id,
          ownerId: skill.ownerId,
          avatar:
            owner?.avatar ||
            "https://ui-avatars.com/api/?background=random&name=" +
              encodeURIComponent(owner?.fullName || "SkillBridge User"),
          name: owner?.fullName || "SkillBridge User",
          department: owner?.department || "Unknown Department",
          time: new Date(skill.$createdAt).toLocaleDateString(),
          skill: skill.title,
          description: skill.description,
          image: "",
          likes: skill.views || 0,
          comments: 0,
        };
      })
    );

    setPosts(feed);
    setLoading(false);
  }

  async function handleToggleSave(post) {
    try {
      await toggleBookmark(post.id);
    } catch (err) {
      if (err.message === "NOT_LOGGED_IN") {
        toast.warning("Sign in to save skills from the feed.");
      } else {
        console.error(err);
        toast.error("Couldn't update your bookmarks right now.");
      }
    }
  }

  async function handleLike(post) {
    try {
      await incrementSkillViews(post.id, post.likes);
      setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, likes: (p.likes || 0) + 1 } : p)));
    } catch (err) {
      console.error(err);
    }
  }

  function handleShare(post) {
    const url = `${window.location.origin}/browse-skills?q=${encodeURIComponent(post.skill)}`;
    if (navigator.share) {
      navigator.share({ title: post.skill, text: post.description, url }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard.");
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Latest Skill Feed</h2>
      </div>

      {loading && (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-56 animate-pulse rounded-3xl bg-white dark:bg-slate-800 shadow-sm" />
          ))}
        </div>
      )}

      {!loading && posts.length === 0 && (
        <div className="rounded-3xl bg-white dark:bg-slate-800 p-10 text-center text-slate-500 dark:text-slate-400 shadow-sm">
          No skills posted yet. Be the first to share one!
        </div>
      )}

      {posts.map((post) => (
        <SkillPost
          key={post.id}
          skillId={post.id}
          {...post}
          saved={isBookmarked(post.id)}
          onToggleSave={() => handleToggleSave(post)}
          onLike={() => handleLike(post)}
          onShare={() => handleShare(post)}
        />
      ))}
    </section>
  );
}

export default SkillFeed;
