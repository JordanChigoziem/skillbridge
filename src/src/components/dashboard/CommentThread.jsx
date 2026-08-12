import { useEffect, useState } from "react";
import { FaPaperPlane } from "react-icons/fa";
import { getCommentsForSkill, addComment, subscribeToComments } from "../../services/commentsService";
import { getUserProfile } from "../../services/userService";
import { account } from "../../services/appwrite";
import { useToast } from "../common/Toast";

function timeAgo(dateString) {
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function CommentThread({ skillId, onCountChange }) {
  const [comments, setComments] = useState([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const raw = await getCommentsForSkill(skillId);
      const enriched = await Promise.all(
        raw.map(async (c) => {
          const author = await getUserProfile(c.authorId);
          return {
            ...c,
            authorName: author?.fullName || "SkillBridge User",
            authorAvatar:
              author?.avatar ||
              `https://ui-avatars.com/api/?background=random&name=${encodeURIComponent(author?.fullName || "User")}`,
          };
        })
      );
      if (!cancelled) {
        setComments(enriched);
        onCountChange?.(enriched.length);
        setLoading(false);
      }
    }

    load();
    const unsubscribe = subscribeToComments(skillId, () => load());
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [skillId]);

  async function handlePost(e) {
    e.preventDefault();
    if (!draft.trim()) return;

    setPosting(true);
    try {
      const authUser = await account.get();
      await addComment(skillId, authUser.$id, draft.trim());
      setDraft("");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Couldn't post your comment. Please try again.");
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="mt-4 border-t border-slate-100 dark:border-slate-700 pt-4">
      {loading ? (
        <p className="text-sm text-slate-400">Loading comments...</p>
      ) : (
        <div className="mb-3 space-y-3">
          {comments.length === 0 && (
            <p className="text-sm text-slate-400">No comments yet — be the first to reply.</p>
          )}
          {comments.map((c) => (
            <div key={c.$id} className="flex items-start gap-3">
              <img src={c.authorAvatar} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
              <div className="min-w-0 rounded-2xl bg-slate-100 dark:bg-slate-900 px-4 py-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{c.authorName}</span>
                  <span className="text-xs text-slate-400">{timeAgo(c.$createdAt)}</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{c.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handlePost} className="flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a comment..."
          className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          disabled={posting || !draft.trim()}
          aria-label="Post comment"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white transition hover:bg-emerald-600 disabled:opacity-50"
        >
          <FaPaperPlane className="text-xs" />
        </button>
      </form>
    </div>
  );
}

export default CommentThread;
