import { serverClient } from "../../../api/client";

export async function addHistory(userId, videoId, progressSeconds = 0) {
  // add entry
  await serverClient.post("/watchHistory", {
    userId,
    videoId,
    watchedAt: new Date().toISOString(),
    progressSeconds
  });

  // keep last 50
  const res = await serverClient.get(`/watchHistory?userId=${userId}&_sort=watchedAt&_order=desc`);
  const list = res.data || [];
  if (list.length <= 50) return;

  const toDelete = list.slice(50);
  await Promise.all(toDelete.map((x) => serverClient.delete(`/watchHistory/${x.id}`)));
}

export async function listHistory(userId) {
  const res = await serverClient.get(`/watchHistory?userId=${userId}&_sort=watchedAt&_order=desc`);
  return res.data || [];
}

export async function clearHistory(userId) {
  const list = await listHistory(userId);
  await Promise.all(list.map((x) => serverClient.delete(`/watchHistory/${x.id}`)));
}
