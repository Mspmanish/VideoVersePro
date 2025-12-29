import { fetchCatalogVideos } from "../../../api/catalogApi";
import { mapVideo } from "../../../models/video.mapper";

export async function getCatalogNormalized() {
  const raw = await fetchCatalogVideos();
  const arr = Array.isArray(raw) ? raw : [];
  return arr.map(mapVideo).filter((v) => v.id);
}
