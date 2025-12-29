import { catalogClient } from "./client";

export async function fetchCatalogVideos() {
  const url =
    "/poudyalanil/ca84582cbeb4fc123a13290a586da925/raw/14a27bd0bcd0cd323b35ad79cf3b493dddf6216b/videos.json";
  const res = await catalogClient.get(url);
  return res.data || [];
}
