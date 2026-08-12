import { FaStar, FaMapMarkerAlt } from "react-icons/fa";

function SkillCard({ image, name, skill, department, rating, onMessage, onConnect, connectLabel = "Connect" }) {
  return (
    <div className="rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="flex items-center justify-between">
        <img src={image} alt={name} className="h-16 w-16 rounded-2xl object-cover" />
        <div className="flex items-center gap-1 rounded-full bg-yellow-100 dark:bg-amber-500/10 px-3 py-1">
          <FaStar className="text-xs text-yellow-500" />
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{rating}</span>
        </div>
      </div>

      <h3 className="mt-5 text-xl font-bold text-slate-800 dark:text-slate-100">{name}</h3>
      <p className="mt-2 font-medium text-emerald-500 dark:text-emerald-400">{skill}</p>

      <div className="mt-4 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <FaMapMarkerAlt />
        {department}
      </div>

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={onMessage}
          className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 py-3 font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60"
        >
          Message
        </button>

        <button
          type="button"
          onClick={onConnect}
          className="flex-1 rounded-xl bg-linear-to-r from-emerald-500 to-cyan-500 py-3 font-semibold text-white"
        >
          {connectLabel}
        </button>
      </div>
    </div>
  );
}

export default SkillCard;
