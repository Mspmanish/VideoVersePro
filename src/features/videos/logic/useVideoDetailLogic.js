import { useEffect, useRef, useState } from "react";
import { getItem } from "../../../storage/storage";
import { STORAGE_KEYS } from "../../../storage/keys";
import { addHistory } from "../services/history.service";
import { getSavedEntry, saveVideo, unsaveVideo, dedupeSaved } from "../../saved/services/saved.service";


export function useVideoDetailLogic(video) {
  const [saving, setSaving] = useState(false);
  const [savedEntry, setSavedEntry] = useState(null);
  const [playError, setPlayError] = useState("");

  const lockRef = useRef(false); // ✅ hard lock (prevents double-tap)
  const videoId = String(video?.id || "");

  useEffect(() => {
    const init = async () => {
      try {
        const userId = await getItem(STORAGE_KEYS.USER_ID);
        if (!userId || !videoId) return;
        const entry = await getSavedEntry(userId, videoId);
        setSavedEntry(entry);
      } catch {}
    };
    init();
  }, [videoId]);

  const toggleSave = async () => {
    if (!videoId) return { action: "noop" };

    // ✅ HARD LOCK
    if (lockRef.current) return { action: "locked" };
    lockRef.current = true;

    setSaving(true);
    try {
      const userId = await getItem(STORAGE_KEYS.USER_ID);
      if (!userId) throw new Error("Not logged in");

      // ✅ always re-check server to avoid stale state
      const serverEntry = await getSavedEntry(userId, videoId);

      if (serverEntry?.id) {
        await unsaveVideo(serverEntry.id);
        setSavedEntry(null);
        return { action: "unsaved" };
      }

      const res = await saveVideo(userId, videoId);

      // ✅ if duplicates somehow created, clean them
      const keep = await dedupeSaved(userId, videoId);

      setSavedEntry(keep || res.data);
      return { action: res.existed ? "already_saved" : "saved" };
    } finally {
      setSaving(false);
      lockRef.current = false;
    }
  };

  const onPlaybackStart = async () => {
    try {
      const userId = await getItem(STORAGE_KEYS.USER_ID);
      if (!userId || !videoId) return;
      await addHistory(userId, videoId, 0);
    } catch {}
  };

  return {
    saving,
    savedEntry,
    toggleSave,
    playError,
    setPlayError,
    onPlaybackStart
  };
}
