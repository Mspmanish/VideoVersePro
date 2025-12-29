import { useCallback, useEffect, useState } from "react";
import { getItem } from "../../../storage/storage";
import { STORAGE_KEYS } from "../../../storage/keys";
import { listPlaylists, deletePlaylist, listPlaylistItems } from "../services/playlists.service";

export function usePlaylistsLogic() {
  const [state, setState] = useState("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [playlists, setPlaylists] = useState([]);

  const load = useCallback(async () => {
    setErrorMsg("");
    setState("loading");
    try {
      const userId = await getItem(STORAGE_KEYS.USER_ID);
      if (!userId) throw new Error("Not logged in");
      const list = await listPlaylists(userId);
      setPlaylists(list);
      setState(list.length ? "ready" : "empty");
    } catch {
      setState("error");
      setErrorMsg("Server down or not logged in.");
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const remove = async (id) => {
    await deletePlaylist(id);
    setPlaylists((p) => p.filter((x) => x.id !== id));
  };

  return { state, errorMsg, playlists, reload: load, remove };
}
