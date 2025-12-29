import { useCallback, useEffect, useMemo, useState } from "react";
import { getCatalogNormalized } from "../services/videos.service";
import { getItem } from "../../../storage/storage";
import { STORAGE_KEYS } from "../../../storage/keys";
import { listSaved } from "../../saved/services/saved.service";

export function useHomeLogic() {
  const [state, setState] = useState("loading"); // loading|error|empty|ready
  const [errorMsg, setErrorMsg] = useState("");
  const [all, setAll] = useState([]);
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [savedMap, setSavedMap] = useState({}); // videoId -> savedEntry

  const pageSize = 10;

  const visible = useMemo(() => all.slice(0, page * pageSize), [all, page]);

  const loadSaved = useCallback(async () => {
    try {
      const userId = await getItem(STORAGE_KEYS.USER_ID);
      if (!userId) return;
      const saved = await listSaved(userId);
      const map = {};
      saved.forEach((s) => (map[String(s.videoId)] = s));
      setSavedMap(map);
    } catch {
      // server down -> ignore (no crash)
    }
  }, []);

  const load = useCallback(async () => {
    setErrorMsg("");
    setState("loading");
    try {
      const data = await getCatalogNormalized();
      setAll(data);
      setPage(1);
      setState(data.length ? "ready" : "empty");
      loadSaved();
    } catch (e) {
      setState("error");
      setErrorMsg("Catalog API failed. Check internet and Retry.");
    }
  }, [loadSaved]);

  useEffect(() => {
    load();
  }, [load]);

  const onEndReached = () => {
    if (visible.length >= all.length) return;
    setPage((p) => p + 1);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const data = await getCatalogNormalized();
      setAll(data);
      setPage(1);
      setState(data.length ? "ready" : "empty");
      await loadSaved();
    } catch {
      // keep old list
    } finally {
      setRefreshing(false);
    }
  };

  return {
    state,
    errorMsg,
    visible,
    onEndReached,
    onRefresh,
    refreshing,
    reload: load,
    savedMap,
    setSavedMap
  };
}
