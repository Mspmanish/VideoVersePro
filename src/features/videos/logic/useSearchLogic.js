import { useEffect, useMemo, useState } from "react";
import { getCatalogNormalized } from "../services/videos.service";
import { debounce } from "../../../utils/debounce";
import { getItem, setItem } from "../../../storage/storage";
import { STORAGE_KEYS } from "../../../storage/keys";

const uniq = (arr) => Array.from(new Set(arr));

export function useSearchLogic() {
  const [state, setState] = useState("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [all, setAll] = useState([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("Most Viewed");
  const [filters, setFilters] = useState({ isLive: false, durationRange: "all", viewsRange: "all", authors: [] });
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const init = async () => {
      try {
        const list = await getCatalogNormalized();
        setAll(list);
        setState(list.length ? "ready" : "empty");
      } catch {
        setState("error");
        setErrorMsg("Catalog API failed. Retry.");
      }

      const h = (await getItem(STORAGE_KEYS.SEARCH_HISTORY)) || [];
      setHistory(Array.isArray(h) ? h : []);
    };
    init();
  }, []);

  const authorsList = useMemo(() => uniq(all.map((v) => v.author)).sort(), [all]);

  const saveHistory = async (q) => {
    const cleaned = q.trim();
    if (!cleaned) return;
    const next = [cleaned, ...history.filter((x) => x !== cleaned)].slice(0, 20);
    setHistory(next);
    await setItem(STORAGE_KEYS.SEARCH_HISTORY, next);
  };

  const setQueryDebounced = useMemo(
    () =>
      debounce((q) => {
        setQuery(q);
      }, 400),
    []
  );

  const trending = useMemo(() => {
    const sorted = [...all].sort((a, b) => (b.views || 0) - (a.views || 0));
    return sorted.slice(0, 5);
  }, [all]);

  const filtered = useMemo(() => {
    let list = [...all];

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((v) =>
        `${v.title} ${v.author} ${v.description}`.toLowerCase().includes(q)
      );
    }

    // Filters
    if (filters.isLive) list = list.filter((v) => v.isLive);

    if (filters.durationRange !== "all") {
      list = list.filter((v) => {
        const m = (v.durationSeconds || 0) / 60;
        if (filters.durationRange === "0-5") return m <= 5;
        if (filters.durationRange === "5-15") return m > 5 && m <= 15;
        if (filters.durationRange === "15+") return m > 15;
        return true;
      });
    }

    if (filters.viewsRange !== "all") {
      list = list.filter((v) => {
        const views = v.views || 0;
        if (filters.viewsRange === "0-1M") return views < 1_000_000;
        if (filters.viewsRange === "1M-10M") return views >= 1_000_000 && views <= 10_000_000;
        if (filters.viewsRange === "10M+") return views > 10_000_000;
        return true;
      });
    }

    if (filters.authors?.length) {
      const set = new Set(filters.authors);
      list = list.filter((v) => set.has(v.author));
    }

    // Sort
    if (sort === "Most Viewed") list.sort((a, b) => (b.views || 0) - (a.views || 0));
    if (sort === "Latest UploadTime") list.sort((a, b) => (b.uploadTime || 0) - (a.uploadTime || 0));
    if (sort === "Duration short -> long") list.sort((a, b) => (a.durationSeconds || 0) - (b.durationSeconds || 0));
    if (sort === "Author A -> Z") list.sort((a, b) => String(a.author).localeCompare(String(b.author)));

    return list;
  }, [all, query, sort, filters]);

  const clearHistory = async () => {
    setHistory([]);
    await setItem(STORAGE_KEYS.SEARCH_HISTORY, []);
  };

  const deleteHistoryItem = async (item) => {
    const next = history.filter((x) => x !== item);
    setHistory(next);
    await setItem(STORAGE_KEYS.SEARCH_HISTORY, next);
  };

  return {
    state,
    errorMsg,
    all,
    filtered,
    trending,
    query,
    setQueryDebounced,
    saveHistory,
    sort,
    setSort,
    filters,
    setFilters,
    authorsList,
    history,
    clearHistory,
    deleteHistoryItem
  };
}
