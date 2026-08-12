import { useState } from "react";
import {
  FaHeart,
  FaRegCommentDots,
  FaShare,
  FaBookmark,
  FaRegBookmark,
  FaEllipsisH,
} from "react-icons/fa";
import CommentThread from "./CommentThread";

function SkillPost({
  skillId,
  avatar,
  name,
  department,
  time,
  skill,
  description,
  image,
  likes,
  comments,
  saved,
  onToggleSave,
  onLike,
  onShare,
}) {
  const [showComments, setShowComments] = useState(false);
  const [commentCount, setCommentCount] = useState(comments || 0);

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <img src={avatar} alt={name} className="h-14 w-14 rounded-full object-cover" />
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100">{name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{department}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-400">{time}</span>
          <button className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100">
            <FaEllipsisH />
          </button>
        </div>
      </div>

      {/* Skill Tag */}
      <div className="mt-5">
        <span className="rounded-full bg-emerald-100 dark:bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          {skill}
        </span>
      </div>

      {/* Description */}
      <p className="mt-5 leading-7 text-slate-600 dark:text-slate-300">{description}</p>

      {image && <img src={image} alt="" className="mt-5 h-72 w-full rounded-2xl object-cover" />}

      {/* Footer */}
      <div className="mt-6 flex items-center justify-between border-t border-slate-100 dark:border-slate-700 pt-5">
        <div className="flex gap-6">
          <button type="button" onClick={onLike} className="flex items-center gap-2 text-slate-500 dark:text-slate-400 transition hover:text-red-500">
            <FaHeart />
            {likes}
          </button>

          <button
            type="button"
            onClick={() => setShowComments((prev) => !prev)}
            className="flex items-center gap-2 text-slate-500 dark:text-slate-400 transition hover:text-blue-500"
          >
            <FaRegCommentDots />
            {commentCount}
          </button>

          <button type="button" onClick={onShare} className="flex items-center gap-2 text-slate-500 dark:text-slate-400 transition hover:text-emerald-500">
            <FaShare />
            Share
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleSave}
          aria-label={saved ? "Remove from saved" : "Save skill"}
          className="text-slate-500 dark:text-slate-400 transition hover:text-emerald-500"
        >
          {saved ? <FaBookmark className="text-emerald-500" /> : <FaRegBookmark />}
        </button>
      </div>

      {showComments && (
        <CommentThread skillId={skillId} onCountChange={setCommentCount} />
      )}
    </div>
  );
}

export default SkillPost;
