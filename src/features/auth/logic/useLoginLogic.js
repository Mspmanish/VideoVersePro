import { useEffect, useState } from "react";
import { loginByEmail, createSession } from "../services/auth.service";
import { getItem, removeItem, setItem } from "../../../storage/storage";
import { STORAGE_KEYS } from "../../../storage/keys";

export function useLoginLogic(navigation) {
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(false);
  const [rememberEmail, setRememberEmail] = useState("");

  useEffect(() => {
    const init = async () => {
      const saved = await getItem(STORAGE_KEYS.REMEMBER_EMAIL);
      if (saved) {
        setRemember(true);
        setRememberEmail(saved);
      }
    };
    init();
  }, []);

  const onSubmit = async (values) => {
    setServerError("");
    setLoading(true);
    try {
      const email = values.email.trim().toLowerCase();
      const user = await loginByEmail(email);

      if (!user) throw new Error("User not found");
      if (String(user.password) !== String(values.password)) throw new Error("Wrong password");

      const session = await createSession(user.id);
      await setItem(STORAGE_KEYS.TOKEN, session.token);
      await setItem(STORAGE_KEYS.USER_ID, user.id);

      if (remember) await setItem(STORAGE_KEYS.REMEMBER_EMAIL, email);
      else await removeItem(STORAGE_KEYS.REMEMBER_EMAIL);

      navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] });
    } catch (e) {
      setServerError(e?.message || "Server error. Is json-server running?");
    } finally {
      setLoading(false);
    }
  };

  return { onSubmit, loading, serverError, remember, setRemember, rememberEmail };
}
