import { serverClient } from "../../../api/client";

export async function listPlaylists(userId) {
  const res = await serverClient.get(`/playlists?userId=${userId}&_sort=createdAt&_order=desc`);
  return res.data || [];
}

export async function createPlaylist(userId, payload) {
  // name unique per user (case-insensitive)
  const existing = await listPlaylists(userId);
  const taken = existing.some((p) => String(p.name).trim().toLowerCase() === String(payload.name).trim().toLowerCase());
  if (taken) throw new Error("Playlist name already exists");

  const res = await serverClient.post("/playlists", {
    userId,
    name: payload.name.trim(),
    description: payload.description || "",
    visibility: payload.visibility || "private",
    createdAt: new Date().toISOString()
  });
  return res.data;
}

export async function updatePlaylist(playlistId, userId, payload) {
  const existing = await listPlaylists(userId);
  const taken = existing.some((p) =>
    p.id !== playlistId && String(p.name).trim().toLowerCase() === String(payload.name).trim().toLowerCase()
  );
  if (taken) throw new Error("Playlist name already exists");

  const res = await serverClient.patch(`/playlists/${playlistId}`, {
    name: payload.name.trim(),
    description: payload.description || "",
    visibility: payload.visibility || "private"
  });
  return res.data;
}

export async function deletePlaylist(playlistId) {
  // delete playlist and its items
  const items = await listPlaylistItems(playlistId);
  await Promise.all(items.map((it) => serverClient.delete(`/playlistItems/${it.id}`)));
  await serverClient.delete(`/playlists/${playlistId}`);
}

export async function listPlaylistItems(playlistId) {
  const res = await serverClient.get(`/playlistItems?playlistId=${playlistId}&_sort=addedAt&_order=desc`);
  return res.data || [];
}

export async function addItem(playlistId, videoId) {
  // prevent duplicates
  const res = await serverClient.get(`/playlistItems?playlistId=${playlistId}&videoId=${encodeURIComponent(videoId)}`);
  const exists = (res.data || [])[0];
  if (exists) return { already: true, data: exists };

  const created = await serverClient.post("/playlistItems", {
    playlistId,
    videoId,
    addedAt: new Date().toISOString()
  });
  return { already: false, data: created.data };
}

export async function removeItem(itemId) {
  await serverClient.delete(`/playlistItems/${itemId}`);
}
