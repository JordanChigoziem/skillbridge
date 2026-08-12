import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaUserCircle, FaLock, FaBell, FaSun, FaMoon, FaDesktop, FaShieldAlt, FaSignOutAlt, FaCamera,
} from "react-icons/fa";
import Sidebar from "../../components/dashboard/Sidebar";
import Topbar from "../../components/dashboard/Topbar";
import PostSkillModal from "../../components/dashboard/PostSkillModal";
import { ToggleSwitch, PasswordField } from "../../components/dashboard/SettingsControls";
import { account } from "../../services/appwrite";
import { getCurrentUserProfile, updateUserProfile, uploadAvatar } from "../../services/userService";
import { useToast } from "../../components/common/Toast";
import { useTheme } from "../../context/ThemeContext";

const NAV_ITEMS = [
  { key: "profile", icon: <FaUserCircle />, title: "Edit Profile", desc: "Update your personal information" },
  { key: "password", icon: <FaLock />, title: "Change Password", desc: "Update your password" },
  { key: "notifications", icon: <FaBell />, title: "Notification Preferences", desc: "Choose what you want to be notified about" },
  { key: "appearance", icon: <FaSun />, title: "Appearance", desc: "Customize your experience" },
  { key: "privacy", icon: <FaShieldAlt />, title: "Privacy", desc: "Manage your privacy settings" },
  { key: "logout", icon: <FaSignOutAlt />, title: "Logout", desc: "Sign out of your account", danger: true },
];

const BIO_LIMIT = 200;
const DEFAULT_NOTIF_PREFS = {
  messages: true,
  inquiries: true,
  ratings: true,
  recommendations: false,
  marketing: false,
};

function Settings() {
  const navigate = useNavigate();
  const toast = useToast();
  const { theme, setTheme } = useTheme();
  const fileInputRef = useRef(null);

  const [activeSection, setActiveSection] = useState("profile");
  const sectionRefs = {
    profile: useRef(null),
    password: useRef(null),
    notifications: useRef(null),
    appearance: useRef(null),
    logout: useRef(null),
  };

  const [profileDocId, setProfileDocId] = useState(null);
  const [profile, setProfile] = useState({
    fullName: "", username: "", email: "", phone: "", faculty: "", department: "", bio: "", avatar: "",
  });
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [savingPassword, setSavingPassword] = useState(false);

  const [notifications, setNotifications] = useState(DEFAULT_NOTIF_PREFS);
  const [showPostModal, setShowPostModal] = useState(false);

  useEffect(() => {
    async function load() {
      const doc = await getCurrentUserProfile();

      if (doc) {
        setProfileDocId(doc.$id);
        setProfile({
          fullName: doc.fullName || "",
          username: doc.username || "",
          email: doc.email || "",
          phone: doc.phone || "",
          faculty: doc.faculty || "",
          department: doc.department || "",
          bio: doc.bio || "",
          avatar: doc.avatar || "",
        });

        if (doc.notifPrefs) {
          try {
            setNotifications({ ...DEFAULT_NOTIF_PREFS, ...JSON.parse(doc.notifPrefs) });
          } catch {
            // Ignore malformed stored preferences and keep defaults.
          }
        }
      }

      setLoadingProfile(false);
    }
    load();
  }, []);

  function updateProfile(field, value) {
    setProfile((prev) => ({ ...prev, [field]: value }));
  }

  function updatePassword(field, value) {
    setPasswords((prev) => ({ ...prev, [field]: value }));
  }

  async function toggleNotification(field) {
    const next = { ...notifications, [field]: !notifications[field] };
    setNotifications(next);

    if (profileDocId) {
      try {
        await updateUserProfile(profileDocId, { notifPrefs: JSON.stringify(next) });
      } catch (err) {
        console.error(err);
        toast.error("Couldn't save that preference.");
      }
    }
  }

  function goToSection(key) {
    setActiveSection(key);
    sectionRefs[key]?.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleSaveProfile(e) {
    e.preventDefault();

    if (!profileDocId) {
      toast.error("Couldn't find your profile. Please try logging in again.");
      return;
    }

    setSavingProfile(true);
    try {
      await updateUserProfile(profileDocId, {
        fullName: profile.fullName,
        username: profile.username,
        phone: profile.phone,
        faculty: profile.faculty,
        department: profile.department,
        bio: profile.bio,
      });
      toast.success("Your profile has been updated.", { title: "Saved" });
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Couldn't save your profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.warning("Please choose an image under 5MB.");
      return;
    }

    if (!profileDocId) {
      toast.error("Couldn't find your profile. Please try logging in again.");
      return;
    }

    setUploadingAvatar(true);
    try {
      const url = await uploadAvatar(file);
      await updateUserProfile(profileDocId, { avatar: url });
      setProfile((prev) => ({ ...prev, avatar: url }));
      toast.success("Profile photo updated.");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Couldn't upload that photo. Please try again.");
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleUpdatePassword(e) {
    e.preventDefault();

    if (!passwords.next || passwords.next.length < 8) {
      toast.warning("Your new password must be at least 8 characters.");
      return;
    }
    if (passwords.next !== passwords.confirm) {
      toast.warning("New password and confirmation don't match.");
      return;
    }

    setSavingPassword(true);
    try {
      await account.updatePassword(passwords.next, passwords.current);
      toast.success("Your password has been changed.", { title: "Password updated" });
      setPasswords({ current: "", next: "", confirm: "" });
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Couldn't update your password.");
    } finally {
      setSavingPassword(false);
    }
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
    <div className="flex h-screen bg-slate-100 dark:bg-slate-900">
      <Sidebar onPostSkill={() => setShowPostModal(true)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />

        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Settings</h1>
              <p className="mt-2 text-slate-500 dark:text-slate-400">Manage your account settings and preferences.</p>
            </div>

            <div className="grid grid-cols-[280px_1fr] gap-6">
              <div className="h-fit space-y-1 rounded-3xl bg-white dark:bg-slate-800 p-3 shadow-sm">
                {NAV_ITEMS.map((item) => {
                  const active = activeSection === item.key;
                  return (
                    <button
                      key={item.key}
                      onClick={() => (item.key === "logout" ? handleLogout() : goToSection(item.key))}
                      className={`flex w-full items-start gap-3 rounded-2xl p-3 text-left transition ${
                        item.danger
                          ? "text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                          : active
                          ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : "text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60"
                      }`}
                    >
                      <span className="mt-0.5 text-lg">{item.icon}</span>
                      <span>
                        <span className="block font-semibold">{item.title}</span>
                        <span className={`block text-sm ${item.danger ? "text-red-400" : "text-slate-500 dark:text-slate-400"}`}>
                          {item.desc}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-6">
                {/* Edit Profile */}
                <div ref={sectionRefs.profile} className="grid grid-cols-[1fr_180px] gap-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm">
                  <form onSubmit={handleSaveProfile}>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Edit Profile</h2>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Update your personal information and how others see you on SkillBridge.
                    </p>

                    <div className="mt-6 grid grid-cols-2 gap-5">
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">Full Name</label>
                        <input
                          value={profile.fullName}
                          onChange={(e) => updateProfile("fullName", e.target.value)}
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">Username</label>
                        <input
                          value={profile.username}
                          onChange={(e) => updateProfile("username", e.target.value)}
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">Email Address</label>
                        <input
                          type="email"
                          value={profile.email}
                          disabled
                          className="w-full cursor-not-allowed rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm text-slate-500 dark:text-slate-400 outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">Phone Number</label>
                        <input
                          value={profile.phone}
                          onChange={(e) => updateProfile("phone", e.target.value)}
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">Faculty</label>
                        <input
                          value={profile.faculty}
                          onChange={(e) => updateProfile("faculty", e.target.value)}
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">Department</label>
                        <input
                          value={profile.department}
                          onChange={(e) => updateProfile("department", e.target.value)}
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="mt-5">
                      <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">Bio</label>
                      <textarea
                        rows={4}
                        maxLength={BIO_LIMIT}
                        value={profile.bio}
                        onChange={(e) => updateProfile("bio", e.target.value)}
                        className="w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
                      />
                      <p className="mt-1 text-right text-xs text-slate-400">{profile.bio.length}/{BIO_LIMIT}</p>
                    </div>

                    <button
                      type="submit"
                      disabled={savingProfile || loadingProfile}
                      className="mt-4 rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-60"
                    >
                      {savingProfile ? "Saving..." : "Save Changes"}
                    </button>
                  </form>

                  <div className="flex flex-col items-center">
                    <img
                      src={
                        profile.avatar ||
                        `https://ui-avatars.com/api/?background=10b981&color=fff&size=200&name=${encodeURIComponent(profile.fullName || "Student")}`
                      }
                      alt="Your avatar"
                      className="h-32 w-32 rounded-full object-cover"
                    />
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingAvatar}
                      className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-700/60 disabled:opacity-60"
                    >
                      <FaCamera />
                      {uploadingAvatar ? "Uploading..." : "Change Photo"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {/* Change Password */}
                  <div ref={sectionRefs.password} className="rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Change Password</h2>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Make sure to use a strong password you don't use elsewhere.
                    </p>

                    <form onSubmit={handleUpdatePassword} className="mt-6 space-y-4">
                      <PasswordField label="Current Password" placeholder="Enter your current password" value={passwords.current} onChange={(e) => updatePassword("current", e.target.value)} />
                      <PasswordField label="New Password" placeholder="Enter new password" value={passwords.next} onChange={(e) => updatePassword("next", e.target.value)} />
                      <PasswordField label="Confirm New Password" placeholder="Confirm new password" value={passwords.confirm} onChange={(e) => updatePassword("confirm", e.target.value)} />

                      <button
                        type="submit"
                        disabled={savingPassword}
                        className="rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-60"
                      >
                        {savingPassword ? "Updating..." : "Update Password"}
                      </button>
                    </form>
                  </div>

                  {/* Notification Preferences */}
                  <div ref={sectionRefs.notifications} className="rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Notification Preferences</h2>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Choose what you want to be notified about.</p>

                    <div className="mt-6 space-y-5">
                      {[
                        { key: "messages", title: "Messages", desc: "Get notified when you receive a new message" },
                        { key: "inquiries", title: "New Inquiries", desc: "Get notified when someone inquires about your skill" },
                        { key: "ratings", title: "Ratings & Reviews", desc: "Get notified when you receive a new rating or review" },
                        { key: "recommendations", title: "Skill Recommendations", desc: "Get notified about skills you might be interested in" },
                        { key: "marketing", title: "Marketing Updates", desc: "Receive updates about new features and tips" },
                      ].map((item) => (
                        <div key={item.key} className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-semibold text-slate-800 dark:text-slate-100">{item.title}</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{item.desc}</p>
                          </div>
                          <ToggleSwitch enabled={notifications[item.key]} onChange={() => toggleNotification(item.key)} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {/* Appearance — now wired to the real ThemeContext */}
                  <div ref={sectionRefs.appearance} className="rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Appearance</h2>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Customize how SkillBridge looks to you.</p>

                    <div className="mt-6 grid grid-cols-3 gap-3">
                      {[
                        { key: "light", label: "Light", icon: <FaSun /> },
                        { key: "dark", label: "Dark", icon: <FaMoon /> },
                        { key: "system", label: "System", icon: <FaDesktop /> },
                      ].map((option) => {
                        const active = theme === option.key;
                        return (
                          <button
                            key={option.key}
                            type="button"
                            onClick={() => setTheme(option.key)}
                            className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                              active
                                ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/60"
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              {option.icon}
                              {option.label}
                            </span>
                            <span className={`h-4 w-4 rounded-full border-2 ${active ? "border-emerald-500 bg-emerald-500" : "border-slate-300 dark:border-slate-600"}`} />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Logout */}
                  <div ref={sectionRefs.logout} className="rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Logout</h2>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Sign out of your account from this device.</p>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-6 flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-5 py-3 font-semibold text-red-500 transition hover:bg-red-100 dark:hover:bg-red-500/20"
                    >
                      <FaSignOutAlt />
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <PostSkillModal open={showPostModal} onClose={() => setShowPostModal(false)} />
    </div>
  );
}

export default Settings;
