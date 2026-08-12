import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  FaHome, FaThLarge, FaGraduationCap, FaComments, FaCog, FaPlus,
} from "react-icons/fa";
import { account } from "../../services/appwrite";
import { getUnreadMessageCount, subscribeToConversations } from "../../services/messagesService";

function Sidebar({ onPostSkill }) {
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let unsubConversations = () => {};

    async function init() {
      try {
        const user = await account.get();
        const refresh = () => getUnreadMessageCount(user.$id).then(setUnreadCount);
        refresh();
        unsubConversations = subscribeToConversations(user.$id, refresh);
      } catch {
        // Not logged in — no badge to show.
      }
    }

    init();
    return () => unsubConversations();
  }, []);

  const menu = [
    { icon: <FaHome />, title: "Dashboard", path: "/dashboard" },
    { icon: <FaThLarge />, title: "Browse Skills", path: "/browse-skills" },
    { icon: <FaGraduationCap />, title: "My Skills", path: "/my-skills" },
    { icon: <FaComments />, title: "Messages", path: "/messages", badge: unreadCount > 0 ? unreadCount : null },
    { icon: <FaCog />, title: "Settings", path: "/settings" },
  ];

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5">
      <div className="mb-8 flex items-center gap-2 px-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-lg font-bold text-white">S</span>
        <span className="text-lg font-bold text-slate-900 dark:text-slate-100">SkillBridge</span>
      </div>

      <button
        onClick={onPostSkill}
        className="mb-6 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 font-semibold text-white transition hover:bg-emerald-600"
      >
        <FaPlus className="text-sm" />
        Post a Skill
      </button>

      <nav className="flex-1 space-y-1">
        {menu.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition ${
                active
                  ? "bg-linear-to-r from-emerald-50 to-cyan-50 dark:from-emerald-500/10 dark:to-cyan-500/10 text-emerald-600 dark:text-emerald-400 font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/60"
              }`}
            >
              <span className="flex items-center gap-3">
                {item.icon}
                {item.title}
              </span>
              {item.badge && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
