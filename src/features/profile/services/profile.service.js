import { serverClient } from "../../../api/client";

export async function getUser(userId) {
  const res = await serverClient.get(`/users/${userId}`);
  return res.data;
}

export async function isPhoneTaken(phone, currentUserId) {
  const res = await serverClient.get(`/users?phone=${encodeURIComponent(phone)}`);
  const list = res.data || [];
  return list.some((u) => u.id !== currentUserId);
}

export async function updateUser(userId, patch) {
  const res = await serverClient.patch(`/users/${userId}`, patch);
  return res.data;
}

export async function getSettings(userId) {
  const res = await serverClient.get(`/settings?userId=${userId}`);
  return (res.data || [])[0] || null;
}

export async function upsertSettings(userId, patch) {
  const existing = await getSettings(userId);
  if (!existing) {
    const res = await serverClient.post("/settings", {
      userId,
      theme: "system",
      autoplay: true,
      dataSaver: false,
      language: "English",
      ...patch
    });
    return res.data;
  }
  const res = await serverClient.patch(`/settings/${existing.id}`, patch);
  return res.data;
}
