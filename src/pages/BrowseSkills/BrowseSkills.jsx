import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  FaSearch, FaChevronDown, FaThLarge, FaList, FaCode, FaPalette, FaPen,
  FaCamera, FaMusic, FaBriefcase, FaLanguage, FaFileExcel, FaFilePowerpoint,
} from "react-icons/fa";
import Sidebar from "../../components/dashboard/Sidebar";
import Topbar from "../../components/dashboard/Topbar";
import TutorCard, { THEMES } from "../../components/dashboard/TutorCard";
import PostSkillModal from "../../components/dashboard/PostSkillModal";
import ReviewModal from "../../components/dashboard/ReviewModal";
import { account } from "../../services/appwrite";
import { getAllSkills, incrementSkillInquiries } from "../../services/skillsService";
import { getUserProfile } from "../../services/userService";
import { getOrCreateConversation } from "../../services/messagesService";
import { createNotification } from "../../services/notificationsService";
import { useBookmarks } from "../../context/BookmarksContext";
import { useToast } from "../../components/common/Toast";

const CATEGORIES = [
  { key: "All", label: "All", icon: <FaThLarge /> },
  { key: "programming", label: "Programming", icon: <FaCode /> },
  { key: "design", label: "Design", icon: <FaPalette /> },
  { key: "writing", label: "Writing", icon: <FaPen /> },
  { key: "photography", label: "Photography", icon: <FaCamera /> },
  { key: "business", label: "Business", icon: <FaBriefcase /> },
  { key: "music", label: "Music", icon: <FaMusic /> },
  { key: "language", label: "Language", icon: <FaLanguage /> },
  { key: "data", label: "Data Analysis", icon: <FaFileExcel /> },
  { key: "presentation", label: "Presentation", icon: <FaFilePowerpoint /> },
];

const THEME_KEYS = Object.keys(THEMES);
function themeForIndex(index) {
  return THEME_KEYS[index % THEME_KEYS.length];
}

function BrowseSkills() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { isBookmarked, toggleBookmark } = useBookmarks();

  const [activeCategory, setActiveCategory] = useState(
    searchParams.get("category")
      ? CATEGORIES.find((c) => c.key === searchParams.get("category"))?.key || "All"
      : "All"
  );
  const [view, setView] = useState("grid");
  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");
  const [sortBy, setSortBy] = useState("relevant");

  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authUser, setAuthUser] = useState(null);

  const [showPostModal, setShowPostModal] = useState(false);
  const [reviewTarget, setReviewTarget] = useState(null);

  useEffect(() => {
    loadSkills();
  }, []);

  async function loadSkills() {
    setLoading(true);

    let user = authUser;
    if (!user) {
      try {
        user = await account.get();
        setAuthUser(user);
      } catch {
        // Not logged in — browsing is still allowed.
      }
    }

    const rawSkills = await getAllSkills();

    const enriched = await Promise.all(
      rawSkills.map(async (skill, index) => {
        const owner = await getUserProfile(skill.ownerId);
        return {
          id: skill.$id,
          skill,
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
          theme: themeForIndex(index),
          category: skill.category,
          ownerId: skill.ownerId,
        };
      })
    );

    setSkills(enriched);
    setLoading(false);
  }

  const visibleSkills = useMemo(() => {
    let list = skills;

    if (activeCategory !== "All") {
      list = list.filter((s) => s.category === activeCategory);
    }

    const term = searchTerm.trim().toLowerCase();
    if (term) {
      list = list.filter(
        (s) =>
          s.role?.toLowerCase().includes(term) ||
          s.description?.toLowerCase().includes(term) ||
          s.name?.toLowerCase().includes(term)
      );
    }

    if (sortBy === "rating") {
      list = [...list].sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
    } else if (sortBy === "reviews") {
      list = [...list].sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
    }

    return list;
  }, [skills, activeCategory, searchTerm, sortBy]);

  async function toggleSaved(item) {
    try {
      await toggleBookmark(item.id);
    } catch (err) {
      if (err.message === "NOT_LOGGED_IN") {
        toast.warning("Sign in to save skills to your bookmarks.");
      } else {
        console.error(err);
        toast.error("Couldn't update your bookmarks right now.");
      }
    }
  }

  // Connect flow, hardened: every failure path now shows a specific toast
  // instead of doing nothing visibly. If this still appears to "do nothing"
  // after this fix, check that the `conversations` and `messages`
  // collections exist in Appwrite and that `participants` has an array
  // index (Query.contains requires one) — those are the most common causes
  // of a silent/failed connect.
  async function handleConnect(item) {
    if (!authUser) {
      toast.warning("Sign in to connect with other students.");
      return;
    }

    if (item.ownerId === authUser.$id) {
      toast.info("This is your own skill listing.");
      return;
    }

    try {
      await incrementSkillInquiries(item.id, item.reviews);

      await createNotification({
        userId: item.ownerId,
        type: "inquiry",
        message: `Someone is interested in your skill "${item.role}".`,
        link: "/my-skills",
      }).catch((err) => {
        console.error("Notification failed to send:", err);
      });

      const conversation = await getOrCreateConversation(authUser.$id, item.ownerId);

      toast.success(`Request sent to ${item.name}. Opening your conversation...`, { title: "Connected" });

      setReviewTarget({
        skillId: item.id,
        ownerId: item.ownerId,
        name: item.name,
        title: item.role,
      });

      navigate(`/messages?c=${conversation.$id}`);
    } catch (err) {
      console.error("Connect failed:", err);
      toast.error(
        err.message || "Couldn't connect right now. If this keeps happening, the conversations/messages collections may not be set up yet in Appwrite.",
        { duration: 6000 }
      );
    }
  }

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-900">
      <Sidebar onPostSkill={() => setShowPostModal(true)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />

        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Browse Skills</h1>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                Find the perfect skills and connect with talented students on campus.
              </p>
            </div>

            <div className="mb-6 grid grid-cols-[2fr_1fr] items-end gap-4 rounded-3xl bg-white dark:bg-slate-800 p-5 shadow-sm">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">Search</label>
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-3">
                  <FaSearch className="text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search skills, tutors, descriptions..."
                    className="w-full bg-transparent text-sm text-slate-800 dark:text-slate-100 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">Sort by</label>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full appearance-none bg-transparent outline-none"
                  >
                    <option value="relevant">Most Relevant</option>
                    <option value="rating">Highest Rated</option>
                    <option value="reviews">Most Reviews</option>
                  </select>
                  <FaChevronDown className="shrink-0 text-xs text-slate-400" />
                </div>
              </div>
            </div>

            <div className="mb-6 flex items-center gap-3 overflow-x-auto pb-1">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    onClick={() => setActiveCategory(cat.key)}
                    className={`flex shrink-0 items-center gap-2 rounded-2xl border px-5 py-3 text-sm font-semibold transition ${
                      active
                        ? "border-emerald-100 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/60"
                    }`}
                  >
                    {cat.icon}
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Showing {visibleSkills.length} of {skills.length} skills
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setView("grid")}
                  aria-label="Grid view"
                  className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                    view === "grid" ? "bg-emerald-500 text-white" : "bg-white dark:bg-slate-800 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
                >
                  <FaThLarge className="text-sm" />
                </button>
                <button
                  onClick={() => setView("list")}
                  aria-label="List view"
                  className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                    view === "list" ? "bg-emerald-500 text-white" : "bg-white dark:bg-slate-800 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
                >
                  <FaList className="text-sm" />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-4 gap-5">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-80 animate-pulse rounded-3xl bg-white dark:bg-slate-800 shadow-sm" />
                ))}
              </div>
            ) : (
              <div className={view === "grid" ? "grid grid-cols-4 gap-5" : "grid grid-cols-1 gap-4"}>
                {visibleSkills.map((item) => (
                  <TutorCard
                    key={item.id}
                    avatar={item.avatar}
                    name={item.name}
                    role={item.role}
                    rating={item.rating}
                    reviews={item.reviews}
                    description={item.description}
                    tags={item.tags}
                    availability={item.availability}
                    theme={item.theme}
                    saved={isBookmarked(item.id)}
                    onToggleSave={() => toggleSaved(item)}
                    onConnect={() => handleConnect(item)}
                  />
                ))}

                {visibleSkills.length === 0 && (
                  <div className="col-span-full rounded-3xl bg-white dark:bg-slate-800 p-12 text-center text-slate-500 dark:text-slate-400 shadow-sm">
                    No skills found. Try a different search or category.
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      <PostSkillModal open={showPostModal} onClose={() => setShowPostModal(false)} onSuccess={loadSkills} />

      <ReviewModal
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        skillId={reviewTarget?.skillId}
        revieweeId={reviewTarget?.ownerId}
        revieweeName={reviewTarget?.name}
        skillTitle={reviewTarget?.title}
        onSubmitted={loadSkills}
      />
    </div>
  );
}

export default BrowseSkills;
