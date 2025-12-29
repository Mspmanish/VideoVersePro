import { useState } from "react";
import { checkEmailExists, checkPhoneExists, registerUser, createSession } from "../services/auth.service";
import { setItem } from "../../../storage/storage";
import { STORAGE_KEYS } from "../../../storage/keys";

export function useRegisterLogic(navigation) {
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (values) => {
    setServerError("");
    setLoading(true);
    try {
      const email = values.email.trim().toLowerCase();
      const phone = values.phone.trim();

      const emailTaken = await checkEmailExists(email);
      if (emailTaken) throw new Error("Email already exists");

      const phoneTaken = await checkPhoneExists(phone);
      if (phoneTaken) throw new Error("Phone already exists");

      const user = await registerUser({
        name: values.name.trim(),
        email,
        phone,
        password: values.password // demo allowed
      });

      const session = await createSession(user.id);
      await setItem(STORAGE_KEYS.TOKEN, session.token);
      await setItem(STORAGE_KEYS.USER_ID, user.id);

      navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] });
    } catch (e) {
      setServerError(e?.message || "Server error. Is json-server running?");
    } finally {
      setLoading(false);
    }
  };

  return { onSubmit, loading, serverError };
}
