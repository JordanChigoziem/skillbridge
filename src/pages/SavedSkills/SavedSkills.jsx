import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBookmark } from "react-icons/fa";
import Sidebar from "../../components/dashboard/Sidebar";
import Topbar from "../../components/dashboard/Topbar";
import TutorCard, { THEMES } from "../../components/dashboard/TutorCard";
import PostSkillModal from "../../components/dashboard/PostSkillModal";
import ReviewModal from "../../components/dashboard/ReviewModal";
import { account } from "../../services/appwrite";
import { getSkillById, incrementSkillInquiries } from "../../services/skillsService";
import { getUserProfile } from "../../services/userService";
import { getOrCreateConversation } from "../../services/messagesService";
import { createNotification } from "../../services/notificationsService";
import { useBookmarks } from "../../context/BookmarksContext";
import { useToast } from "../../components/common/Toast";

const THEME_KEYS = Object.keys(THEMES);

function SavedSkills() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authUser, setAuthUser] = useState(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [reviewTarget, setReviewTarget] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();
  const { bookmarkMap, toggleBookmark } = useBookmarks();

  useEffect(() => {
    load();
  }, [bookmarkMap]);

  async function load() {
    setLoading(true);
    try {
      const user = await account.get();
      setAuthUser(user);

      const skillIds = Object.keys(bookmarkMap);

      const enriched = await Promise.all(
        skillIds.map(async (skillId, index) => {
          const skill = await getSkillById(skillId);
          if (!skill) return null;
          const owner = await getUserProfile(skill.ownerId);

          return {
            bookmarkId: bookmarkMap[skillId],
            id: skill.$id,
            avatar:
              owner?.avatar ||
              `https://ui-avatars.com/api/?background=random&name=${encodeURIComponent(owner?.fullName || "Student")}`,
            name: owner?.fullName || "SkillBridge User",
            role: skill.title,
            rating: skill.rating ? Number(skill.rating).toFixed(1) : "New",
            reviews: skill.ratingCount || 0,
            description: skill.description,
            tags: [skill.category, skill.exchangeMode].filter(Boolean),
            availability: index % 2 === 0 ? "today" : "tomorrow",
            theme: THEME_KEYS[index % THEME_KEYS.length],
            ownerId: skill.ownerId,
          };
        })
      );

      setItems(enriched.filter(Boolean));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleUnsave(item) {
    try {
      await toggleBookmark(item.id);
      toast.info(`Removed "${item.role}" from your saved skills.`);
    } catch (err) {
      console.error(err);
      toast.error("Couldn't remove that bookmark right now.");
    }
  }

  async function handleConnect(item) {
    if (!authUser) return;

    try {
      await incrementSkillInquiries(item.id, item.reviews);

      await createNotification({
        userId: item.ownerId,
        type: "inquiry",
        message: `Someone is interested in your skill "${item.role}".`,
        link: "/my-skills",
      }).catch((err) => console.error("Notification failed:", err));

      const conversation = await getOrCreateConversation(authUser.$id, item.ownerId);
      toast.success(`Request sent to ${item.name}.`, { title: "Connected" });

      setReviewTarget({ skillId: item.id, ownerId: item.ownerId, name: item.name, title: item.role });

      navigate(`/messages?c=${conversation.$id}`);
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Couldn't send that request. Please try again.");
    }
  }

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-900">
      <Sidebar onPostSkill={() => setShowPostModal(true)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />

        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="mb-8 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-2xl text-emerald-500">
                <FaBookmark />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Saved Skills</h1>
                <p className="mt-1 text-slate-500 dark:text-slate-400">
                  Skills you bookmarked from the live feed and browse page.
                </p>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-4 gap-5">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-80 animate-pulse rounded-3xl bg-white dark:bg-slate-800 shadow-sm" />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-3xl bg-white dark:bg-slate-800 p-12 text-center text-slate-500 dark:text-slate-400 shadow-sm">
                You haven't saved any skills yet. Tap the bookmark icon on a skill in Browse Skills to save it here.
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-5">
                {items.map((item) => (
                  <TutorCard
                    key={item.bookmarkId}
                    avatar={item.avatar}
                    name={item.name}
                    role={item.role}
                    rating={item.rating}
                    reviews={item.reviews}
                    description={item.description}
                    tags={item.tags}
                    availability={item.availability}
                    theme={item.theme}
                    saved={true}
                    onToggleSave={() => handleUnsave(item)}
                    onConnect={() => handleConnect(item)}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      <PostSkillModal open={showPostModal} onClose={() => setShowPostModal(false)} onSuccess={load} />

      <ReviewModal
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        skillId={reviewTarget?.skillId}
        revieweeId={reviewTarget?.ownerId}
        revieweeName={reviewTarget?.name}
        skillTitle={reviewTarget?.title}
        onSubmitted={load}
      />
    </div>
  );
}

export default SavedSkills;
