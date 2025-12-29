import { useState } from "react";

export function useForgotLogic(navigation) {
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      navigation.navigate("Otp");
    }, 800);
  };

  return { onSubmit, loading };
}
