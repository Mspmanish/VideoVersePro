import React, { useEffect, useState } from "react";
import { FlatList, TouchableOpacity, Text, StyleSheet, View } from "react-native";
import Screen from "../../../components/Screen";
import ScreenState from "../../../components/ScreenState";
import VideoCard from "../../../components/VideoCard";
import { COLORS } from "../../../theme/colors";
import { SPACING } from "../../../theme/spacing";
import { listPlaylistItems, removeItem } from "../services/playlists.service";
import { getCatalogNormalized } from "../../videos/services/videos.service";

export default function PlaylistDetailScreen({ route, navigation }) {
  const playlist = route.params?.playlist;
  const [state, setState] = useState("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [items, setItems] = useState([]);

  const load = async () => {
    setState("loading"); setErrorMsg("");
    try {
      const [pi, catalog] = await Promise.all([listPlaylistItems(playlist.id), getCatalogNormalized()]);
      const map = {};
      catalog.forEach((v) => (map[v.id] = v));
      const merged = pi.map((x) => ({ ...x, video: map[String(x.videoId)] })).filter((x) => x.video);
      setItems(merged);
      setState(merged.length ? "ready" : "empty");
    } catch {
      setState("error"); setErrorMsg("Server down? Retry.");
    }
  };

  useEffect(() => { load(); }, []);

  const del = async (id) => {
    await removeItem(id);
    setItems((p) => p.filter((x) => x.id !== id));
  };

  return (
    <Screen
      title={playlist?.name || "Playlist"}
      right={
        <TouchableOpacity onPress={() => navigation.navigate("CreateEditPlaylist", { playlist })}>
          <Text style={styles.link}>Edit</Text>
        </TouchableOpacity>
      }
    >
      <Text style={styles.meta}>{playlist?.visibility} • {playlist?.description || "No description"}</Text>
      <View style={{ height: 10 }} />
      <ScreenState state={state} message={state === "error" ? errorMsg : state === "empty" ? "No videos in this playlist." : undefined} onRetry={load}>
        <FlatList
          data={items}
          keyExtractor={(x) => String(x.id)}
          renderItem={({ item }) => (
            <VideoCard
              item={item.video}
              onPress={() => navigation.navigate("VideoDetail", { video: item.video })}
              right={
                <TouchableOpacity onPress={() => del(item.id)} style={styles.del}>
                  <Text style={styles.delTxt}>Remove</Text>
                </TouchableOpacity>
              }
            />
          )}
          showsVerticalScrollIndicator={false}
        />
      </ScreenState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  link: { color: COLORS.primary, fontWeight: "900", fontSize: 16 },
  meta: { color: COLORS.muted, fontWeight: "700" },
  del: { backgroundColor: "rgba(255,77,109,0.15)", paddingHorizontal: 10, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: COLORS.border },
  delTxt: { color: COLORS.danger, fontWeight: "900" }
});
