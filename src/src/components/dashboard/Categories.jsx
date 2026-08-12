import { FaCode, FaPaintBrush, FaCamera, FaMusic, FaChartLine, FaLanguage } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getCategoryCounts } from "../../services/skillsService";
import client, { DATABASE_ID } from "../../services/appwrite";

const SKILLS_TABLE_ID = "skills";

function Categories() {
  const [counts, setCounts] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const data = await getCategoryCounts();
      if (!cancelled) setCounts(data);
    }

    load();

    const unsubscribe = client.subscribe(
      `databases.${DATABASE_ID}.collections.${SKILLS_TABLE_ID}.documents`,
      () => load()
    );

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const categories = [
    { key: "programming", icon: <FaCode />, title: "Programming", courses: `${counts.programming || 0} Skills` },
    { key: "design", icon: <FaPaintBrush />, title: "Design", courses: `${counts.design || 0} Skills` },
    { key: "photography", icon: <FaCamera />, title: "Photography", courses: `${counts.photography || 0} Skills` },
    { key: "music", icon: <FaMusic />, title: "Music", courses: `${counts.music || 0} Skills` },
    { key: "business", icon: <FaChartLine />, title: "Business", courses: `${counts.business || 0} Skills` },
    { key: "language", icon: <FaLanguage />, title: "Languages", courses: `${counts.language || 0} Skills` },
  ];

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Explore Categories</h2>
      </div>
      <div className="grid grid-cols-6 gap-4">
        {categories.map((category) => (
          <button
            key={category.title}
            onClick={() => navigate(`/browse-skills?category=${category.key}`)}
            className="group rounded-2xl bg-white dark:bg-slate-800 p-4 text-center shadow-sm transition hover:-translate-y-1 hover:bg-emerald-500 hover:shadow-lg"
          >
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-xl text-emerald-500 group-hover:bg-white/20 group-hover:text-white">
              {category.icon}
            </span>
            <h3 className="mt-3 font-bold text-slate-800 dark:text-slate-100 group-hover:text-white">{category.title}</h3>
            <p className="text-xs text-slate-400 group-hover:text-white/80">{category.courses}</p>
          </button>
        ))}
      </div>
    </section>
  );
}

export default Categories;
