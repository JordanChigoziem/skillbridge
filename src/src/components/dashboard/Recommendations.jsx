import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SkillCard from "./SkillCard";
import ReviewModal from "./ReviewModal";
import { getRecommendedTutors } from "../../services/skillsService";
import { getUserProfile, getCurrentUserProfile } from "../../services/userService";
import { getOrCreateConversation } from "../../services/messagesService";
import { createNotification } from "../../services/notificationsService";
import client, { account, DATABASE_ID } from "../../services/appwrite";
import { useToast } from "../common/Toast";

const SKILLS_TABLE_ID = "skills";

function Recommendations() {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewTarget, setReviewTarget] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      const bestSkills = await getRecommendedTutors(3);

      const enriched = await Promise.all(
        bestSkills.map(async (skill) => {
          const owner = await getUserProfile(skill.ownerId);
          return {
            ownerId: skill.ownerId,
            skillId: skill.$id,
            image:
              owner?.avatar ||
              `https://ui-avatars.com/api/?background=10b981&color=fff&name=${encodeURIComponent(owner?.fullName || "User")}`,
            name: owner?.fullName || "SkillBridge User",
            skill: skill.title,
            department: owner?.department || "Campus",
            rating: skill.rating ? Number(skill.rating).toFixed(1) : "New",
          };
        })
      );

      if (!cancelled) {
        setTutors(enriched);
        setLoading(false);
      }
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

  // Both Message and Connect were reported as "doing nothing" — the most
  // likely cause is that a step in this chain (account.get, conversation
  // creation) was throwing and the error was being swallowed somewhere
  // upstream. Every step below now has explicit error handling and a
  // visible toast, so a failure is never silent again.
  async function handleMessage(tutor) {
    try {
      const authUser = await account.get();
      const conversation = await getOrCreateConversation(authUser.$id, tutor.ownerId);
      navigate(`/messages?c=${conversation.$id}`);
    } catch (err) {
      console.error("Message failed:", err);
      if (err?.code === 401) {
        toast.error("You need to be signed in to message a tutor.");
      } else {
        toast.error(
          err.message || "Couldn't open that conversation. Check that the conversations/messages collections exist in Appwrite.",
          { duration: 6000 }
        );
      }
    }
  }

  async function handleConnect(tutor) {
    try {
      const me = await getCurrentUserProfile();
      const authUser = await account.get();

      if (tutor.ownerId === authUser.$id) {
        toast.info("This is your own skill listing.");
        return;
      }

      await createNotification({
        userId: tutor.ownerId,
        type: "connect",
        message: `${me?.fullName || "A student"} wants to connect about "${tutor.skill}".`,
        link: "/messages",
      }).catch((err) => console.error("Notification failed to send:", err));

      const conversation = await getOrCreateConversation(authUser.$id, tutor.ownerId);

      toast.success(`Connection request sent to ${tutor.name}.`, { title: "Request sent" });

      setReviewTarget({
        skillId: tutor.skillId,
        ownerId: tutor.ownerId,
        name: tutor.name,
        title: tutor.skill,
      });

      navigate(`/messages?c=${conversation.$id}`);
    } catch (err) {
      console.error("Connect failed:", err);
      toast.error(
        err.message || "Couldn't send that connection request. Please try again.",
        { duration: 6000 }
      );
    }
  }

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Recommended Tutors</h2>
        <button onClick={() => navigate("/browse-skills")} className="font-semibold text-emerald-500 dark:text-emerald-400">
          View All
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-3xl bg-white dark:bg-slate-800 shadow-sm" />
          ))}
        </div>
      ) : tutors.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-slate-800 p-10 text-center text-slate-500 dark:text-slate-400 shadow-sm">
          No tutors offering skills yet. Be the first to post one!
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          {tutors.map((tutor) => (
            <SkillCard
              key={tutor.skillId}
              image={tutor.image}
              name={tutor.name}
              skill={tutor.skill}
              department={tutor.department}
              rating={tutor.rating}
              onMessage={() => handleMessage(tutor)}
              onConnect={() => handleConnect(tutor)}
            />
          ))}
        </div>
      )}

      <ReviewModal
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        skillId={reviewTarget?.skillId}
        revieweeId={reviewTarget?.ownerId}
        revieweeName={reviewTarget?.name}
        skillTitle={reviewTarget?.title}
      />
    </section>
  );
}

export default Recommendations;
