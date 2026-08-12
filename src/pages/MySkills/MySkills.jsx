import { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import Sidebar from "../../components/dashboard/Sidebar";
import Topbar from "../../components/dashboard/Topbar";
import SkillManageCard from "../../components/dashboard/SkillManageCard";
import PostSkillModal from "../../components/dashboard/PostSkillModal";
import { account } from "../../services/appwrite";
import {
  getSkillsByUser,
  updateSkillStatus,
  deleteSkill as deleteSkillFromDB,
} from "../../services/skillsService";
import { useToast } from "../../components/common/Toast";

function MySkills() {
  const [skills, setSkills] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [showPostModal, setShowPostModal] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const toast = useToast();

  useEffect(() => {
    loadSkills();
  }, []);

  async function loadSkills() {
    try {
      const user = await account.get();
      const mySkills = await getSkillsByUser(user.$id);
      setSkills(mySkills);
    } catch (err) {
      console.error(err);
    }
  }

  async function toggleSkill(id) {
    try {
      const skill = skills.find((s) => s.$id === id);
      const newStatus = skill.status === "Active" ? "Paused" : "Active";

      await updateSkillStatus(id, newStatus);

      setSkills((prev) => prev.map((s) => (s.$id === id ? { ...s, status: newStatus } : s)));
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Couldn't update that skill's status.");
    }
  }

  async function deleteSkill(id) {
    const confirmed = window.confirm("Are you sure you want to delete this skill?");
    if (!confirmed) return;

    try {
      await deleteSkillFromDB(id);
      setSkills((prev) => prev.filter((s) => s.$id !== id));
      toast.success("Skill deleted successfully.");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Couldn't delete that skill.");
    }
  }

  const visibleSkills = skills.filter((s) => {
    if (activeTab === "all") return true;
    if (activeTab === "active") return s.status === "Active";
    if (activeTab === "paused") return s.status !== "Active";
    return true;
  });

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-900">
      <Sidebar onPostSkill={() => setShowPostModal(true)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />

        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">My Skills</h1>
                <p className="mt-2 text-slate-500 dark:text-slate-400">Manage the skills you've posted.</p>
              </div>
              <button
                onClick={() => {
                  setEditingSkill(null);
                  setShowPostModal(true);
                }}
                className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-white hover:bg-emerald-600"
              >
                <FaPlus className="text-sm" />
                Post a Skill
              </button>
            </div>

            <div className="mb-6 flex gap-2">
              {["all", "active", "paused"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize transition ${
                    activeTab === tab
                      ? "bg-emerald-500 text-white"
                      : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/60"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {visibleSkills.length === 0 ? (
              <div className="rounded-3xl bg-white dark:bg-slate-800 p-12 text-center text-slate-500 dark:text-slate-400 shadow-sm">
                You haven't posted any skills yet.
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-5">
                {visibleSkills.map((skill) => (
                  <SkillManageCard
                    key={skill.$id}
                    skill={skill}
                    onToggle={toggleSkill}
                    onDelete={deleteSkill}
                    onEdit={(s) => {
                      setEditingSkill(s);
                      setShowPostModal(true);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      <PostSkillModal
        open={showPostModal}
        skill={editingSkill}
        onClose={() => {
          setShowPostModal(false);
          setEditingSkill(null);
        }}
        onSuccess={loadSkills}
      />
    </div>
  );
}

export default MySkills;
