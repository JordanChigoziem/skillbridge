import { useEffect, useState } from "react";
import Sidebar from "../../components/dashboard/Sidebar";
import Topbar from "../../components/dashboard/Topbar";
import RightSidebar from "../../components/dashboard/RightSidebar";
import Welcome from "../../components/dashboard/Welcome";
import Categories from "../../components/dashboard/Categories";
import QuickActions from "../../components/dashboard/QuickActions";
import Recommendations from "../../components/dashboard/Recommendations";
import SkillFeed from "../../components/dashboard/SkillFeed";
import PostSkillModal from "../../components/dashboard/PostSkillModal";
import { getCurrentUserProfile } from "../../services/userService";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [showPostModal, setShowPostModal] = useState(false);

  useEffect(() => {
    getCurrentUserProfile().then(setUser);
  }, []);

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-900">
      <Sidebar onPostSkill={() => setShowPostModal(true)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />

        <div className="px-8 pt-5">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
            {user ? `Welcome back, ${user.fullName}` : "Loading..."}
          </h1>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <main className="flex-1 space-y-8 overflow-y-auto p-8">
            <Welcome />
            <Categories />
            <QuickActions onPostSkill={() => setShowPostModal(true)} />
            <Recommendations />
            <SkillFeed />
          </main>

          <RightSidebar />
        </div>
      </div>

      <PostSkillModal open={showPostModal} onClose={() => setShowPostModal(false)} />
    </div>
  );
}

export default Dashboard;
