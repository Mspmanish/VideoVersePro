import { useCallback, useEffect, useState } from "react";
import { getItem, removeItem, setItem } from "../../../storage/storage";
import { STORAGE_KEYS } from "../../../storage/keys";
import { getUser, isPhoneTaken, updateUser } from "../services/profile.service";

export function useProfileLogic(navigation) {
  const [state, setState] = useState("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [user, setUser] = useState(null);

  const load = useCallback(async () => {
    setState("loading"); setErrorMsg("");
    try {
      const userId = await getItem(STORAGE_KEYS.USER_ID);
      if (!userId) throw new Error("Not logged in");
      const u = await getUser(userId);
      setUser(u);
      setState("ready");
    } catch {
      setState("error");
      setErrorMsg("Server down or not logged in.");
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const logout = async () => {
    await removeItem(STORAGE_KEYS.TOKEN);
    await removeItem(STORAGE_KEYS.USER_ID);
    navigation.reset({ index: 0, routes: [{ name: "Auth" }] });
  };

  const save = async (values) => {
    const userId = await getItem(STORAGE_KEYS.USER_ID);
    if (!userId) throw new Error("Not logged in");
    const taken = await isPhoneTaken(values.phone, userId);
    if (taken) throw new Error("Phone already exists");
    const patch = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      avatarUrl: values.avatarUrl || "",
      bio: values.bio || "",
      dob: values.dob
    };
    const updated = await updateUser(userId, patch);
    setUser(updated);
  };

  return { state, errorMsg, user, reload: load, logout, save };
}
