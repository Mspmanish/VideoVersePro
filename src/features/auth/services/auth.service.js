import { serverClient } from "../../../api/client";

const nowIso = () => new Date().toISOString();
const addHours = (h) => new Date(Date.now() + h * 3600 * 1000).toISOString();
const makeToken = () => `vv_${Math.random().toString(16).slice(2)}_${Date.now()}`;

export async function checkEmailExists(email) {
  const res = await serverClient.get(`/users?email=${encodeURIComponent(email)}`);
  return (res.data || []).length > 0;
}

export async function checkPhoneExists(phone) {
  const res = await serverClient.get(`/users?phone=${encodeURIComponent(phone)}`);
  return (res.data || []).length > 0;
}

export async function registerUser(payload) {
  const res = await serverClient.post("/users", { ...payload, createdAt: nowIso() });
  return res.data;
}

export async function loginByEmail(email) {
  const res = await serverClient.get(`/users?email=${encodeURIComponent(email)}`);
  return (res.data || [])[0] || null;
}

export async function createSession(userId) {
  const session = {
    userId,
    token: makeToken(),
    createdAt: nowIso(),
    expiresAt: addHours(72)
  };
  const res = await serverClient.post("/sessions", session);
  return res.data;
}
