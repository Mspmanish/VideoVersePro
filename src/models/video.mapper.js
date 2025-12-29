const safeNumber = (v) => {
  if (v == null) return 0;
  const s = String(v);
  const n = Number(s.replace(/[^0-9]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

const durationToSeconds = (d) => {
  if (!d) return 0;
  const parts = String(d).split(":").map((x) => Number(x));
  if (parts.some((n) => !Number.isFinite(n))) return 0;

  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
};

const safeDate = (s) => {
  const t = Date.parse(String(s || ""));
  return Number.isFinite(t) ? t : null;
};

const stripTrailingSlashForMedia = (url) => {
  if (!url) return null;
  let u = String(url).trim();

  // ✅ remove trailing "/" for media urls (mp4/m3u8/etc)
  // e.g. ...BigBuckBunny.mp4/  -> ...BigBuckBunny.mp4
  if (u.endsWith("/") && /\.[a-z0-9]{2,5}\//i.test(u)) {
    u = u.slice(0, -1);
  }

  return u;
};

// ✅ normalize URL + allow file/content for local images (future-proof)
const safeUrl = (u, { allowLocal = false, forceHttps = false } = {}) => {
  if (!u) return null;
  const str = String(u).trim();

  if (allowLocal && (str.startsWith("file://") || str.startsWith("content://"))) return str;

  // ✅ optional: force https (helps Android cleartext issues)
  const maybe = forceHttps && str.startsWith("http://") ? str.replace("http://", "https://") : str;

  try {
    const x = new URL(maybe);
    return stripTrailingSlashForMedia(x.toString()); // ✅ key fix here
  } catch {
    return null;
  }
};

export function mapVideo(raw) {
  return {
    id: String(raw?.id ?? raw?.videoId ?? ""),
    title: raw?.title ?? "Unknown",
    author: raw?.author ?? "Unknown",
    description: raw?.description ?? "",
    views: safeNumber(raw?.views),
    subscribers: safeNumber(raw?.subscriber),
    durationSeconds: durationToSeconds(raw?.duration),
    uploadTime: safeDate(raw?.uploadTime),
    isLive: Boolean(raw?.isLive),
    thumbnailUrl: safeUrl(raw?.thumbnailUrl),
    // ✅ forceHttps: true + strip trailing slash -> avoids 404 like .mp4/
    videoUrl: safeUrl(raw?.videoUrl, { forceHttps: true })
  };
}
