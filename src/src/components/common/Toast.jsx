import { createContext, useCallback, useContext, useRef, useState } from "react";
import {
  FaCheckCircle,
  FaExclamationCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaTimes,
} from "react-icons/fa";

const ToastContext = createContext(null);

const STYLES = {
  success: { icon: <FaCheckCircle />, iconWrap: "bg-emerald-100 text-emerald-600", bar: "bg-emerald-500" },
  error: { icon: <FaExclamationCircle />, iconWrap: "bg-red-100 text-red-600", bar: "bg-red-500" },
  warning: { icon: <FaExclamationTriangle />, iconWrap: "bg-amber-100 text-amber-600", bar: "bg-amber-500" },
  info: { icon: <FaInfoCircle />, iconWrap: "bg-cyan-100 text-cyan-600", bar: "bg-cyan-500" },
};

let idCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const show = useCallback(
    (type, message, opts = {}) => {
      const id = ++idCounter;
      const duration = opts.duration ?? 4500;
      setToasts((prev) => [...prev, { id, type, message, title: opts.title }]);
      if (duration > 0) {
        timers.current[id] = setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  const api = {
    show,
    dismiss,
    success: (message, opts) => show("success", message, opts),
    error: (message, opts) => show("error", message, opts),
    warning: (message, opts) => show("warning", message, opts),
    info: (message, opts) => show("info", message, opts),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed right-5 top-5 z-[200] flex w-full max-w-sm flex-col gap-3">
        {toasts.map((t) => {
          const style = STYLES[t.type] || STYLES.info;
          return (
            <div
              key={t.id}
              role="alert"
              className="pointer-events-auto flex w-full animate-[toast-in_0.25s_ease-out] items-start gap-3 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-2xl ring-1 ring-slate-200 dark:ring-slate-700"
            >
              <span className={`flex h-4 w-1 shrink-0 self-stretch rounded-full ${style.bar}`} />
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base ${style.iconWrap}`}>
                {style.icon}
              </div>
              <div className="min-w-0 flex-1 pt-0.5">
                {t.title && <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{t.title}</p>}
                <p className="text-sm leading-5 text-slate-600 dark:text-slate-300">{t.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <FaTimes className="text-xs" />
              </button>
            </div>
          );
        })}
      </div>
      <style>{`
        @keyframes toast-in {
          from { opacity: 0; transform: translateX(24px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
