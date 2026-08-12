import { account } from "../../services/appwrite";
import { createSkill, updateSkill } from "../../services/skillsService";
import { useState, useEffect } from "react";
import { useToast } from "../common/Toast";

const CATEGORIES = [
  { value: "programming", label: "Programming" },
  { value: "design", label: "Design" },
  { value: "writing", label: "Writing" },
  { value: "photography", label: "Photography" },
  { value: "business", label: "Business" },
  { value: "music", label: "Music" },
  { value: "language", label: "Language" },
  { value: "data", label: "Data Analysis" },
  { value: "presentation", label: "Presentation" },
];

function PostSkillModal({ open, onClose, onSuccess, skill }) {
  const toast = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("offer");
  const [exchangeMode, setExchangeMode] = useState("free");

  useEffect(() => {
    if (skill) {
      setTitle(skill.title);
      setDescription(skill.description);
      setCategory(skill.category);
      setType(skill.type);
      setExchangeMode(skill.exchangeMode);
    } else {
      setTitle("");
      setDescription("");
      setCategory("");
      setType("offer");
      setExchangeMode("free");
    }
  }, [skill, open]);

  if (!open) return null;

  async function handlePublish() {
    if (!title.trim()) {
      toast.warning("Please enter a skill title.");
      return;
    }
    if (!description.trim()) {
      toast.warning("Please enter a description.");
      return;
    }
    if (!category) {
      toast.warning("Please select a category.");
      return;
    }

    try {
      const user = await account.get();

      if (skill) {
        await updateSkill(skill.$id, { title, description, category, type, exchangeMode });
      } else {
        await createSkill({
          ownerId: user.$id,
          title,
          description,
          category,
          type,
          exchangeMode,
          status: "Active",
          views: 0,
          inquiries: 0,
          rating: 0,
          ratingCount: 0,
        });
      }

      toast.success(
        skill ? "Your skill has been updated." : "Your skill is now live for other students to see.",
        { title: skill ? "Skill updated" : "Skill posted 🎉" }
      );

      setTitle("");
      setDescription("");
      setCategory("");
      setType("offer");
      setExchangeMode("free");

      if (onSuccess) await onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Something went wrong. Please try again.");
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-2xl">
        <h2 className="mb-4 text-xl font-bold text-slate-900 dark:text-slate-100">
          {skill ? "Edit Skill" : "Post a Skill"}
        </h2>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. React for Beginners"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what you're offering or looking for..."
              className="w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
              >
                <option value="">Select category</option>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
              >
                <option value="offer">Offer a Skill</option>
                <option value="request">Request a Skill</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">Exchange Mode</label>
            <select
              value={exchangeMode}
              onChange={(e) => setExchangeMode(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
            >
              <option value="free">Free</option>
              <option value="paid">Paid</option>
              <option value="barter">Barter</option>
            </select>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 py-3 font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePublish}
            className="flex-1 rounded-xl bg-emerald-500 py-3 font-semibold text-white hover:bg-emerald-600"
          >
            {skill ? "Save Changes" : "Publish Skill"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PostSkillModal;
