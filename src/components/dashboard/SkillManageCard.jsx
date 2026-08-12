import { FaEye, FaCommentDots, FaStar, FaPen, FaTrash, FaToggleOn, FaToggleOff } from "react-icons/fa";
import { getSkillIcon } from "../../utils/skillIcons.jsx";

function SkillManageCard({ skill, onEdit, onDelete, onToggle }) {
  const Icon = getSkillIcon(skill);
  const isActive = skill.status === "Active";

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-xl text-emerald-500">
            <Icon />
          </span>
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100">{skill.title}</h3>
            <p className="text-xs capitalize text-slate-400">{skill.category}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggle?.(skill.$id)}
          aria-label={isActive ? "Pause skill" : "Activate skill"}
          className={isActive ? "text-emerald-500" : "text-slate-300 dark:text-slate-600"}
        >
          {isActive ? <FaToggleOn className="text-2xl" /> : <FaToggleOff className="text-2xl" />}
        </button>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{skill.description}</p>

      <div className="mt-4 flex items-center gap-4 text-xs text-slate-400">
        <span className="flex items-center gap-1"><FaEye />{skill.views || 0} views</span>
        <span className="flex items-center gap-1"><FaCommentDots />{skill.inquiries || 0} inquiries</span>
        <span className="flex items-center gap-1"><FaStar className="text-amber-400" />{skill.rating ? Number(skill.rating).toFixed(1) : "New"}</span>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => onEdit?.(skill)}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60"
        >
          <FaPen className="text-xs" />
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete?.(skill.$id)}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 dark:border-red-500/30 py-2 text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
        >
          <FaTrash className="text-xs" />
          Delete
        </button>
      </div>
    </div>
  );
}

export default SkillManageCard;
