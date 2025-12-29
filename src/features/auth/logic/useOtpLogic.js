import { useEffect, useMemo, useState } from "react";

export function useOtpLogic(navigation) {
  const [seconds, setSeconds] = useState(60);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  const canResend = seconds === 0;

  const resend = () => {
    if (!canResend) return;
    setSeconds(60);
  };

  const onSubmit = async (values) => {
    setServerError("");
    setLoading(true);
    try {
      // Fake OTP: accept 123456
      if (values.otp !== "123456") throw new Error("Wrong OTP (try 123456)");
      navigation.goBack();
    } catch (e) {
      setServerError(e?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  return { seconds, canResend, resend, onSubmit, loading, serverError };
}
