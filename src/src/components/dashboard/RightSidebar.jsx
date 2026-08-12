import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaFire, FaEye, FaCommentDots } from "react-icons/fa";
import { getTrendingSkills } from "../../services/skillsService";
import { getUserProfile } from "../../services/userService";
import { getSkillIcon } from "../../utils/skillIcons.jsx";

function RightSidebar() {
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const skills = await getTrendingSkills(5);

      const enriched = await Promise.all(
        skills.map(async (skill) => {
          const owner = await getUserProfile(skill.ownerId);
          return {
            id: skill.$id,
            title: skill.title,
            category: skill.category,
            views: skill.views || 0,
            inquiries: skill.inquiries || 0,
            ownerName: owner?.fullName || "SkillBridge User",
            Icon: getSkillIcon(skill),
          };
        })
      );

      if (!cancelled) {
        setTrending(enriched);
        setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <aside className="w-80 shrink-0 space-y-6 p-6">
      <div className="rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <FaFire className="text-orange-500" />
          <h3 className="font-bold text-slate-800 dark:text-slate-100">Trending Skills</h3>
        </div>

        {loading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-700" />
            ))}
          </div>
        )}

        {!loading && trending.length === 0 && (
          <p className="text-sm text-slate-400">No activity yet — post or view a skill to get things started.</p>
        )}

        <div className="space-y-1">
          {trending.map((item) => {
            const Icon = item.Icon;
            return (
              <button
                key={item.id}
                onClick={() => navigate(`/browse-skills?q=${encodeURIComponent(item.title)}`)}
                className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-700/60"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500">
                  <Icon />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{item.title}</span>
                  <span className="block truncate text-xs text-slate-400">by {item.ownerName}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-0.5 text-xs text-slate-400">
                  <span className="flex items-center gap-1"><FaEye className="text-[10px]" />{item.views}</span>
                  <span className="flex items-center gap-1"><FaCommentDots className="text-[10px]" />{item.inquiries}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

export default RightSidebar;
