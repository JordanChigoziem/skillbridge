import { FaCheck, FaCheckDouble } from "react-icons/fa";

function ChatBubble({ text, time, fromMe, seen }) {
  return (
    <div className={`flex ${fromMe ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-md rounded-2xl px-5 py-3 ${
          fromMe
            ? "rounded-br-md bg-emerald-100 dark:bg-emerald-500/20 text-slate-800 dark:text-emerald-50"
            : "rounded-bl-md bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100"
        }`}
      >
        <p className="text-sm">{text}</p>
        <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-400">
          <span>{time}</span>
          {fromMe && (seen ? <FaCheckDouble className="text-emerald-500" /> : <FaCheck />)}
        </div>
      </div>
    </div>
  );
}

export default ChatBubble;
