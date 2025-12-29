import { serverClient } from "../../../api/client";

export async function validateSession(token) {
  try {
    const res = await serverClient.get(`/sessions?token=${encodeURIComponent(token)}`);
    const s = (res.data || [])[0];
    if (!s) return false;
    const exp = Date.parse(s.expiresAt);
    return Number.isFinite(exp) && exp > Date.now();
  } catch {
    // server down -> treat as invalid, but app won't crash
    return false;
  }
}
