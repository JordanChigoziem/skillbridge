import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FaSearch, FaPaperPlane } from "react-icons/fa";
import Sidebar from "../../components/dashboard/Sidebar";
import Topbar from "../../components/dashboard/Topbar";
import ChatBubble from "../../components/dashboard/ChatBubble";
import PostSkillModal from "../../components/dashboard/PostSkillModal";
import { account } from "../../services/appwrite";
import { getUserProfile } from "../../services/userService";
import {
  getConversationsForUser,
  getMessages,
  sendMessage,
  markMessagesSeen,
  subscribeToMessages,
  subscribeToConversations,
} from "../../services/messagesService";
import { createNotification } from "../../services/notificationsService";
import { useToast } from "../../components/common/Toast";

function formatTime(dateString) {
  if (!dateString) return "";
  return new Date(dateString).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function Messages() {
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();

  const [authUser, setAuthUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(searchParams.get("c") || null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [conversationSearch, setConversationSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [showPostModal, setShowPostModal] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    async function init() {
      try {
        const user = await account.get();
        setAuthUser(user);
        await loadConversations(user.$id);
      } catch (err) {
        console.error(err);
        setLoadError(
          "Couldn't load your conversations. If this persists, check that the conversations/messages collections exist in Appwrite and that `participants` has an array index."
        );
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  useEffect(() => {
    if (!authUser) return;
    const unsub = subscribeToConversations(authUser.$id, () => loadConversations(authUser.$id));
    return () => unsub();
  }, [authUser]);

  async function loadConversations(userId) {
    try {
      const convos = await getConversationsForUser(userId);

      const enriched = await Promise.all(
        convos.map(async (c) => {
          const otherId = c.participants.find((p) => p !== userId);
          const other = await getUserProfile(otherId);

          return {
            id: c.$id,
            otherId,
            name: other?.fullName || "SkillBridge User",
            role: other?.department || "Student",
            avatar:
              other?.avatar ||
              `https://ui-avatars.com/api/?background=random&name=${encodeURIComponent(other?.fullName || "Student")}`,
            lastMessage: c.lastMessage,
            time: c.lastMessageAt,
          };
        })
      );

      setConversations(enriched);
      setLoadError(null);
    } catch (err) {
      console.error(err);
      setLoadError(
        "Couldn't load your conversations. If this persists, check that the conversations/messages collections exist in Appwrite."
      );
    }
  }

  useEffect(() => {
    if (!activeId || !authUser) return;

    async function loadActiveMessages() {
      try {
        const msgs = await getMessages(activeId);
        setMessages(msgs);
        markMessagesSeen(msgs, authUser.$id).catch((err) =>
          console.error("Failed to mark messages seen (likely a permissions issue):", err)
        );
      } catch (err) {
        console.error(err);
        toast.error("Couldn't load messages for this conversation.");
      }
    }

    loadActiveMessages();
    const unsub = subscribeToMessages(activeId, () => loadActiveMessages());
    return () => unsub();
  }, [activeId, authUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function selectConversation(id) {
    setActiveId(id);
    setSearchParams({ c: id });
  }

  async function handleSend(e) {
    e.preventDefault();
    if (!draft.trim() || !activeId || !authUser) return;

    const text = draft.trim();
    setDraft("");

    try {
      await sendMessage(activeId, authUser.$id, text);

      const conversation = conversations.find((c) => c.id === activeId);
      if (conversation?.otherId) {
        await createNotification({
          userId: conversation.otherId,
          type: "message",
          message: `New message: "${text.slice(0, 60)}"`,
          link: `/messages?c=${activeId}`,
        }).catch((err) => console.error("Notification failed to send:", err));
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Couldn't send that message. Please try again.");
    }
  }

  const activeConversation = conversations.find((c) => c.id === activeId);

  const visibleConversations = conversationSearch.trim()
    ? conversations.filter((c) => c.name.toLowerCase().includes(conversationSearch.trim().toLowerCase()))
    : conversations;

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-900">
      <Sidebar onPostSkill={() => setShowPostModal(true)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />

        <main className="flex-1 overflow-hidden p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Messages</h1>
            <p className="mt-2 text-slate-500 dark:text-slate-400">Connect and collaborate with students.</p>
          </div>

          {loadError && (
            <div className="mb-4 rounded-2xl bg-red-50 dark:bg-red-500/10 px-5 py-3 text-sm text-red-600 dark:text-red-400">
              {loadError}
            </div>
          )}

          <div className="flex h-[calc(100%-88px)] gap-6">
            <div className="flex w-96 shrink-0 flex-col rounded-3xl bg-white dark:bg-slate-800 p-4 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-3">
                  <FaSearch className="text-slate-400" />
                  <input
                    type="text"
                    value={conversationSearch}
                    onChange={(e) => setConversationSearch(e.target.value)}
                    placeholder="Search conversations..."
                    className="w-full bg-transparent text-sm text-slate-800 dark:text-slate-100 outline-none"
                  />
                </div>
              </div>

              <div className="flex-1 space-y-1 overflow-y-auto">
                {loading && <p className="p-4 text-center text-sm text-slate-400">Loading conversations...</p>}

                {!loading && visibleConversations.length === 0 && !loadError && (
                  <p className="p-4 text-center text-sm text-slate-400">
                    No conversations yet. Message a tutor from Browse Skills to start one.
                  </p>
                )}

                {visibleConversations.map((c) => {
                  const active = c.id === activeId;
                  return (
                    <button
                      key={c.id}
                      onClick={() => selectConversation(c.id)}
                      className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${
                        active ? "bg-emerald-50 dark:bg-emerald-500/10" : "hover:bg-slate-50 dark:hover:bg-slate-700/60"
                      }`}
                    >
                      <img src={c.avatar} alt={c.name} className="h-12 w-12 shrink-0 rounded-full object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate font-semibold text-slate-800 dark:text-slate-100">{c.name}</h3>
                          <span className="shrink-0 text-xs text-slate-400">{formatTime(c.time)}</span>
                        </div>
                        <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-slate-400">
                          {c.lastMessage || "Say hello 👋"}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-1 flex-col rounded-3xl bg-white dark:bg-slate-800 shadow-sm">
              {activeConversation ? (
                <>
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={activeConversation.avatar} alt={activeConversation.name} className="h-11 w-11 rounded-full object-cover" />
                      <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-100">{activeConversation.name}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{activeConversation.role}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 space-y-4 overflow-y-auto px-6 py-6">
                    {messages.length === 0 && (
                      <div className="flex justify-center">
                        <span className="rounded-full bg-slate-100 dark:bg-slate-700 px-4 py-1 text-xs font-medium text-slate-500 dark:text-slate-300">
                          Say hello to start the conversation
                        </span>
                      </div>
                    )}

                    {messages.map((m) => (
                      <ChatBubble key={m.$id} text={m.text} time={formatTime(m.$createdAt)} fromMe={m.senderId === authUser?.$id} seen={m.seen} />
                    ))}

                    <div ref={messagesEndRef} />
                  </div>

                  <form onSubmit={handleSend} className="flex items-center gap-3 border-t border-slate-100 dark:border-slate-700 px-6 py-4">
                    <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-3">
                      <input
                        type="text"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder="Type a message..."
                        className="w-full bg-transparent text-sm text-slate-800 dark:text-slate-100 outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      aria-label="Send message"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white transition hover:bg-emerald-600"
                    >
                      <FaPaperPlane className="text-sm" />
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex flex-1 items-center justify-center text-slate-400">
                  Select a conversation to start chatting.
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <PostSkillModal open={showPostModal} onClose={() => setShowPostModal(false)} />
    </div>
  );
}

export default Messages;
