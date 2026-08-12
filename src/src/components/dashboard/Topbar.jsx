import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaSearch,
  FaBell,
  FaBookmark,
  FaChevronDown,
  FaUserGraduate,
  FaBook,
  FaSignOutAlt,
  FaCog,
} from "react-icons/fa";
import { account } from "../../services/appwrite";
import { getCurrentUserProfile } from "../../services/userService";
import { getAllSkills } from "../../services/skillsService";
import { getAllUsers } from "../../services/userService";
import { getOrCreateConversation } from "../../services/messagesService";
import { useBookmarks } from "../../context/BookmarksContext";
import {
  getNotifications,
  markAllNotificationsRead,
  subscribeToNotifications,
} from "../../services/notificationsService";
import { useToast } from "../common/Toast";

function timeAgo(dateString) {
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function Topbar() {
  const navigate = useNavigate();
  const toast = useToast();
  const { bookmarkCount } = useBookmarks();

  const [currentUser, setCurrentUser] = useState(null);
  const [authUser, setAuthUser] = useState(null);

  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [allSkills, setAllSkills] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const searchRef = useRef(null);

  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [markingRead, setMarkingRead] = useState(false);
  const notifRef = useRef(null);

  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    async function loadUser() {
      try {
        const auth = await account.get();
        setAuthUser(auth);
        const profile = await getCurrentUserProfile();
        setCurrentUser(profile);
      } catch {
        // Not logged in
      }
    }
    loadUser();
  }, []);

  useEffect(() => {
    async function preload() {
      const [skills, users] = await Promise.all([getAllSkills(), getAllUsers()]);
      setAllSkills(skills);
      setAllUsers(users);
    }
    preload();
  }, []);

  useEffect(() => {
    if (!authUser) return;
    let unsub = () => {};

    async function loadNotifications() {
      const notifs = await getNotifications(authUser.$id);
      setNotifications(notifs);
    }

    loadNotifications();
    unsub = subscribeToNotifications(authUser.$id, () => loadNotifications());
    return () => unsub();
  }, [authUser]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const lowerQuery = query.trim().toLowerCase();

  const matchedSkills = lowerQuery
    ? allSkills.filter((s) => s.title?.toLowerCase().includes(lowerQuery) || s.category?.toLowerCase().includes(lowerQuery)).slice(0, 4)
    : [];

  const matchedUsers = lowerQuery
    ? allUsers.filter((u) => u.$id !== currentUser?.$id && (u.fullName?.toLowerCase().includes(lowerQuery) || u.department?.toLowerCase().includes(lowerQuery))).slice(0, 4)
    : [];

  function goToSkill(skill) {
    setSearchOpen(false);
    setQuery("");
    navigate(`/browse-skills?q=${encodeURIComponent(skill.title)}`);
  }

  async function goToUser(user) {
    setSearchOpen(false);
    setQuery("");
    try {
      const authenticated = authUser || (await account.get());
      const conversation = await getOrCreateConversation(authenticated.$id, user.ownerId || user.$id);
      navigate(`/messages?c=${conversation.$id}`);
    } catch (err) {
      console.error(err);
      toast.error("Sign in to message other students.");
    }
  }

  // Marking notifications read requires the Appwrite `notifications`
  // collection to grant UPDATE permission to authenticated users at the
  // collection level (not just the document creator). If that permission
  // isn't set, this write fails silently server-side and the "read" state
  // reverts on the next page load — this handler now surfaces that failure
  // instead of hiding it.
  async function handleOpenNotifications() {
    const opening = !notifOpen;
    setNotifOpen(opening);

    if (opening && authUser && unreadCount > 0) {
      setMarkingRead(true);
      const previous = notifications;
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

      try {
        await markAllNotificationsRead(authUser.$id);
      } catch (err) {
        console.error(err);
        setNotifications(previous);
        toast.error(
          "Couldn't mark notifications as read — this usually means the notifications collection needs an update permission fix in Appwrite (ask your backend admin).",
          { duration: 7000 }
        );
      } finally {
        setMarkingRead(false);
      }
    }
  }

  function handleNotificationClick(notif) {
    setNotifOpen(false);
    if (notif.link) navigate(notif.link);
  }

  async function handleLogout() {
    try {
      await account.deleteSession("current");
    } catch (err) {
      console.error(err);
    } finally {
      navigate("/");
    }
  }

  return (
    <header className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-10 py-6">
      {/* Search */}
      <div ref={searchRef} className="relative w-105">
        <div className="flex w-full items-center rounded-2xl bg-slate-100 dark:bg-slate-900 px-5 py-4">
          <FaSearch className="text-slate-400" />
          <input
            type="text"
            value={query}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search skills, students..."
            className="ml-4 w-full bg-transparent text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none"
          />
        </div>

        {searchOpen && lowerQuery && (
          <div className="absolute left-0 right-0 top-full z-30 mt-2 max-h-96 overflow-y-auto rounded-2xl bg-white dark:bg-slate-800 p-3 shadow-2xl ring-1 ring-slate-200 dark:ring-slate-700">
            {matchedSkills.length === 0 && matchedUsers.length === 0 && (
              <p className="p-4 text-center text-sm text-slate-400">No skills or students found for "{query}".</p>
            )}

            {matchedSkills.length > 0 && (
              <div className="mb-2">
                <p className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-wide text-slate-400">Skills</p>
                {matchedSkills.map((skill) => (
                  <button key={skill.$id} onClick={() => goToSkill(skill)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-700/60">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500">
                      <FaBook />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-slate-800 dark:text-slate-100">{skill.title}</span>
                      <span className="block truncate text-xs capitalize text-slate-400">{skill.category}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {matchedUsers.length > 0 && (
              <div>
                <p className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-wide text-slate-400">Students</p>
                {matchedUsers.map((user) => (
                  <button key={user.$id} onClick={() => goToUser(user)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-700/60">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500">
                      <FaUserGraduate />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-slate-800 dark:text-slate-100">{user.fullName}</span>
                      <span className="block truncate text-xs text-slate-400">{user.department || "Student"}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right */}
      <div className="flex items-center gap-6">
        <button
          type="button"
          onClick={() => navigate("/saved")}
          aria-label="Saved skills"
          className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
        >
          <FaBookmark />
          {bookmarkCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-xs text-white">
              {bookmarkCount}
            </span>
          )}
        </button>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={handleOpenNotifications}
            aria-label="Notifications"
            className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            <FaBell />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full z-30 mt-2 w-80 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 shadow-2xl ring-1 ring-slate-200 dark:ring-slate-700">
              <div className="border-b border-slate-100 dark:border-slate-700 px-5 py-3">
                <h3 className="font-bold text-slate-800 dark:text-slate-100">Notifications</h3>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="p-6 text-center text-sm text-slate-400">You're all caught up.</p>
                ) : (
                  notifications.map((notif) => (
                    <button
                      key={notif.$id}
                      onClick={() => handleNotificationClick(notif)}
                      className={`flex w-full flex-col items-start gap-1 border-b border-slate-50 dark:border-slate-700/60 px-5 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-700/60 ${
                        !notif.read ? "bg-emerald-50/40 dark:bg-emerald-500/5" : ""
                      }`}
                    >
                      <span className="text-sm text-slate-700 dark:text-slate-200">{notif.message}</span>
                      <span className="text-xs text-slate-400">{timeAgo(notif.$createdAt)}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div ref={profileRef} className="relative">
          <button type="button" onClick={() => setProfileOpen((prev) => !prev)} className="flex items-center gap-3">
            <img
              src={
                currentUser?.avatar ||
                `https://ui-avatars.com/api/?background=10b981&color=fff&name=${encodeURIComponent(currentUser?.fullName || "Student")}`
              }
              alt=""
              className="h-12 w-12 rounded-full object-cover"
            />
            <div className="text-left">
              <h3 className="font-semibold text-slate-800 dark:text-slate-100">{currentUser?.fullName?.split(" ")[0] || "Loading..."}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{currentUser?.department || ""}</p>
            </div>
            <FaChevronDown className="text-slate-400" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full z-30 mt-2 w-56 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 p-2 shadow-2xl ring-1 ring-slate-200 dark:ring-slate-700">
              <button
                onClick={() => {
                  setProfileOpen(false);
                  navigate("/settings");
                }}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-700/60"
              >
                <FaCog className="text-slate-400" />
                Settings
              </button>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium text-red-500 transition hover:bg-red-50 dark:hover:bg-red-500/10"
              >
                <FaSignOutAlt />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
