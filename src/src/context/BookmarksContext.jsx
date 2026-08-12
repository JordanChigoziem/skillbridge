import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { account } from "../services/appwrite";
import {
  getBookmarks,
  addBookmark,
  removeBookmark,
  subscribeToBookmarks,
} from "../services/bookmarksService";

const BookmarksContext = createContext(null);

export function BookmarksProvider({ children }) {
  const [authUserId, setAuthUserId] = useState(null);
  // Map of skillId -> bookmark document id, for O(1) "is this saved?" checks
  const [bookmarkMap, setBookmarkMap] = useState({});
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async (userId) => {
    if (!userId) return;
    const bookmarks = await getBookmarks(userId);
    const map = {};
    bookmarks.forEach((b) => {
      map[b.skillId] = b.$id;
    });
    setBookmarkMap(map);
  }, []);

  useEffect(() => {
    let unsubscribe = () => {};

    async function init() {
      try {
        const user = await account.get();
        setAuthUserId(user.$id);
        await refresh(user.$id);
        unsubscribe = subscribeToBookmarks(user.$id, () => refresh(user.$id));
      } catch {
        // Not logged in — bookmarks stay empty.
      } finally {
        setLoading(false);
      }
    }

    init();
    return () => unsubscribe();
  }, [refresh]);

  const isBookmarked = useCallback((skillId) => Boolean(bookmarkMap[skillId]), [bookmarkMap]);

  // Toggles a bookmark and updates local state immediately (optimistic),
  // so every component reading from this context — including the Topbar's
  // badge count — reflects the change instantly, without depending on the
  // realtime subscription round-trip.
  const toggleBookmark = useCallback(
    async (skillId) => {
      if (!authUserId) {
        throw new Error("NOT_LOGGED_IN");
      }

      const existingId = bookmarkMap[skillId];

      if (existingId) {
        setBookmarkMap((prev) => {
          const next = { ...prev };
          delete next[skillId];
          return next;
        });
        try {
          await removeBookmark(existingId);
        } catch (err) {
          // Roll back on failure
          setBookmarkMap((prev) => ({ ...prev, [skillId]: existingId }));
          throw err;
        }
        return { saved: false };
      } else {
        const tempId = `pending-${skillId}`;
        setBookmarkMap((prev) => ({ ...prev, [skillId]: tempId }));
        try {
          const created = await addBookmark(authUserId, skillId);
          setBookmarkMap((prev) => ({ ...prev, [skillId]: created.$id }));
        } catch (err) {
          setBookmarkMap((prev) => {
            const next = { ...prev };
            delete next[skillId];
            return next;
          });
          throw err;
        }
        return { saved: true };
      }
    },
    [authUserId, bookmarkMap]
  );

  const bookmarkCount = Object.keys(bookmarkMap).length;

  return (
    <BookmarksContext.Provider
      value={{ bookmarkMap, isBookmarked, toggleBookmark, bookmarkCount, loading, authUserId }}
    >
      {children}
    </BookmarksContext.Provider>
  );
}

export function useBookmarks() {
  const ctx = useContext(BookmarksContext);
  if (!ctx) {
    throw new Error("useBookmarks must be used within a BookmarksProvider");
  }
  return ctx;
}
