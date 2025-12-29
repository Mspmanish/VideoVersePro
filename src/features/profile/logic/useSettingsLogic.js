import { useCallback, useEffect, useState } from "react";
import { getItem, setItem } from "../../../storage/storage";
import { STORAGE_KEYS } from "../../../storage/keys";
import { getSettings, upsertSettings } from "../services/profile.service";

const fallback = { theme: "system", autoplay: true, dataSaver: false, language: "English" };

export function useSettingsLogic() {
  const [state, setState] = useState("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [settings, setSettings] = useState(fallback);

  const load = useCallback(async () => {
    setState("loading"); setErrorMsg("");
    try {
      const userId = await getItem(STORAGE_KEYS.USER_ID);
      if (!userId) throw new Error("Not logged in");
      const s = await getSettings(userId);
      if (s) setSettings(s);
      else setSettings(fallback);
      setState("ready");
    } catch {
      // fallback to AsyncStorage
      const local = await getItem(STORAGE_KEYS.SETTINGS_FALLBACK);
      setSettings(local || fallback);
      setState("ready");
      setErrorMsg("Server unreachable. Using local settings.");
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    try {
      const userId = await getItem(STORAGE_KEYS.USER_ID);
      if (!userId) throw new Error("Not logged in");
      await upsertSettings(userId, patch);
    } catch {
      await setItem(STORAGE_KEYS.SETTINGS_FALLBACK, next);
    }
  };

  return { state, errorMsg, settings, save };
}
