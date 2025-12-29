import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { getItem } from "../../../storage/storage";
import { STORAGE_KEYS } from "../../../storage/keys";
import { listSaved, unsaveVideo } from "../services/saved.service";
import { getCatalogNormalized } from "../../videos/services/videos.service";

export function useSavedLogic() {
  const [state, setState] = useState("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [items, setItems] = useState([]);

  const load = useCallback(async () => {
    setErrorMsg("");
    setState("loading");
    try {
      const userId = await getItem(STORAGE_KEYS.USER_ID);
      if (!userId) throw new Error("Not logged in");

      const [saved, catalog] = await Promise.all([listSaved(userId), getCatalogNormalized()]);

      const map = {};
      catalog.forEach((v) => (map[String(v.id)] = v));

      const merged = (saved || [])
        .map((s) => ({
          savedId: s.id,
          savedAt: s.savedAt,
          video: map[String(s.videoId)]
        }))
        .filter((x) => x.video);

      setItems(merged);
      setState(merged.length ? "ready" : "empty");
    } catch (e) {
      setItems([]);
      setState("error");
      setErrorMsg(e?.message === "Not logged in" ? "Please login again." : "Server down. Retry.");
    }
  }, []);

  // first mount load
  useEffect(() => {
    load();
  }, [load]);

  // ✅ every time Saved tab comes in focus, reload
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const remove = useCallback(async (savedId) => {
    try {
      await unsaveVideo(savedId);
      setItems((prev) => prev.filter((x) => x.savedId !== savedId));
      // if list became empty
      setState((prevState) => {
        const nextLen = items.length - 1; // best effort
        return nextLen <= 0 ? "empty" : prevState;
      });
    } catch {
      setState("error");
      setErrorMsg("Failed to unsave. Server down?");
    }
  }, []);

  return { state, errorMsg, items, reload: load, remove };
}
