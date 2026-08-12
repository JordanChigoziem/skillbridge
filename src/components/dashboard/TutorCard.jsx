import { FaStar, FaRegBookmark, FaBookmark, FaClock } from "react-icons/fa";

export const THEMES = {
  emerald: {
    tag: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    dotToday: "bg-emerald-500",
    button: "border-emerald-500 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10",
    ring: "ring-emerald-100 dark:ring-emerald-500/20",
  },
  violet: {
    tag: "bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300",
    dotToday: "bg-emerald-500",
    button: "border-violet-500 text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10",
    ring: "ring-violet-100 dark:ring-violet-500/20",
  },
  blue: {
    tag: "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300",
    dotToday: "bg-emerald-500",
    button: "border-blue-500 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10",
    ring: "ring-blue-100 dark:ring-blue-500/20",
  },
  amber: {
    tag: "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300",
    dotToday: "bg-emerald-500",
    button: "border-amber-500 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-500/10",
    ring: "ring-amber-100 dark:ring-amber-500/20",
  },
  orange: {
    tag: "bg-orange-50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-300",
    dotToday: "bg-emerald-500",
    button: "border-orange-500 text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-500/10",
    ring: "ring-orange-100 dark:ring-orange-500/20",
  },
};

function TutorCard({
  avatar,
  name,
  role,
  rating,
  reviews,
  description,
  tags,
  availability,
  theme,
  saved,
  onToggleSave,
  onConnect,
}) {
  const style = THEMES[theme] || THEMES.emerald;

  return (
    <div className={`rounded-3xl bg-white dark:bg-slate-800 p-5 shadow-sm ring-1 ${style.ring} transition duration-300 hover:-translate-y-1 hover:shadow-xl`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <img src={avatar} alt={name} className="h-12 w-12 rounded-full object-cover" />
          <div className="min-w-0">
            <h3 className="truncate font-bold text-slate-800 dark:text-slate-100">{name}</h3>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{role}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleSave}
          aria-label={saved ? "Remove from saved" : "Save skill"}
          className="text-slate-400 dark:text-slate-500 transition hover:text-slate-600 dark:hover:text-slate-300"
        >
          {saved ? <FaBookmark className="text-emerald-500" /> : <FaRegBookmark />}
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <FaStar className="text-xs text-amber-400" />
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{rating}</span>
        <span className="text-xs text-slate-400">({reviews} reviews)</span>
      </div>

      <p className="mt-3 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">{description}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {tags.map((tag, i) => (
          <span key={i} className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${style.tag}`}>
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
        <span className={`h-1.5 w-1.5 rounded-full ${style.dotToday}`} />
        <FaClock className="text-[10px]" />
        Available {availability}
      </div>

      <button
        type="button"
        onClick={onConnect}
        className={`mt-5 w-full rounded-xl border py-2.5 font-semibold transition ${style.button}`}
      >
        Message / Connect
      </button>
    </div>
  );
}

export default TutorCard;
