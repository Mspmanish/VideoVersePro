import { serverClient } from "../../../api/client";

export async function getSavedEntry(userId, videoId) {
  const vid = String(videoId);
  const res = await serverClient.get("/savedVideos", { params: { userId, videoId: vid } });
  return res.data?.[0] ?? null;
}

export async function listSaved(userId) {
  const res = await serverClient.get("/savedVideos", {
    params: { userId, _sort: "savedAt", _order: "desc" }
  });
  return res.data || [];
}

// ✅ Idempotent save: check first then create
export async function saveVideo(userId, videoId) {
  const vid = String(videoId);

  const existing = await serverClient.get("/savedVideos", { params: { userId, videoId: vid } });
  if (existing.data?.length) {
    return { data: existing.data[0], existed: true };
  }

  const res = await serverClient.post("/savedVideos", {
    userId,
    videoId: vid,
    savedAt: new Date().toISOString()
  });

  return { data: res.data, existed: false };
}

export async function unsaveVideo(savedId) {
  return serverClient.delete(`/savedVideos/${savedId}`);
}

// ✅ clean duplicates if already created
export async function dedupeSaved(userId, videoId) {
  const vid = String(videoId);

  const res = await serverClient.get("/savedVideos", { params: { userId, videoId: vid } });
  const arr = res.data || [];
  if (arr.length <= 1) return arr[0] ?? null;

  const sorted = [...arr].sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
  const keep = sorted[0];
  const extra = sorted.slice(1);

  await Promise.all(extra.map((x) => serverClient.delete(`/savedVideos/${x.id}`)));
  return keep;
}
