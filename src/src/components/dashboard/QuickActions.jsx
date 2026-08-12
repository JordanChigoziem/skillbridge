import { FaPlus, FaSearch, FaUserFriends, FaCalendarAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useToast } from "../common/Toast";

function QuickActions({ onPostSkill }) {
  const navigate = useNavigate();
  const toast = useToast();

  const actions = [
    {
      icon: <FaPlus />,
      title: "Post a Skill",
      description: "Share your knowledge with students",
      color: "from-emerald-500 to-cyan-500",
      action: () => onPostSkill?.(),
    },
    {
      icon: <FaSearch />,
      title: "Find Skills",
      description: "Discover new skills to learn",
      color: "from-indigo-500 to-purple-500",
      action: () => navigate("/browse-skills"),
    },
    {
      icon: <FaUserFriends />,
      title: "Find Mentors",
      description: "Connect with skilled students",
      color: "from-orange-500 to-red-500",
      action: () => navigate("/browse-skills"),
    },
    {
      icon: <FaCalendarAlt />,
      title: "Join Events",
      description: "Attend workshops and meetups",
      color: "from-pink-500 to-purple-500",
      action: () => toast.info("Events are coming soon 🚀", { title: "Coming soon" }),
    },
  ];

  return (
    <section>
      <h2 className="mb-4 text-2xl font-bold text-slate-900 dark:text-slate-100">Quick Actions</h2>
      <div className="grid grid-cols-4 gap-5">
        {actions.map((a) => (
          <button
            key={a.title}
            onClick={a.action}
            className="rounded-3xl bg-white dark:bg-slate-800 p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-r ${a.color} text-white`}>
              {a.icon}
            </span>
            <h3 className="mt-4 font-bold text-slate-800 dark:text-slate-100">{a.title}</h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{a.description}</p>
          </button>
        ))}
      </div>
    </section>
  );
}

export default QuickActions;
