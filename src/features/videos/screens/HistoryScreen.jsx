import React, { useEffect, useState } from "react";
import { FlatList, Text, TouchableOpacity, StyleSheet, View, Alert } from "react-native";
import Screen from "../../../components/Screen";
import ScreenState from "../../../components/ScreenState";
import VideoCard from "../../../components/VideoCard";
import AppButton from "../../../components/AppButton";
import { COLORS } from "../../../theme/colors";
import { SPACING } from "../../../theme/spacing";
import { getItem } from "../../../storage/storage";
import { STORAGE_KEYS } from "../../../storage/keys";
import { listHistory, clearHistory } from "../services/history.service";
import { getCatalogNormalized } from "../services/videos.service";

export default function HistoryScreen({ navigation }) {
  const [state, setState] = useState("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [items, setItems] = useState([]);

  const load = async () => {
    setState("loading"); setErrorMsg("");
    try {
      const userId = await getItem(STORAGE_KEYS.USER_ID);
      if (!userId) throw new Error("Not logged in");
      const [hist, catalog] = await Promise.all([listHistory(userId), getCatalogNormalized()]);
      const map = {};
      catalog.forEach((v) => (map[v.id] = v));
      const merged = hist.map((h) => ({ ...h, video: map[String(h.videoId)] })).filter((x) => x.video);
      setItems(merged);
      setState(merged.length ? "ready" : "empty");
    } catch {
      setState("error"); setErrorMsg("Server down or not logged in.");
    }
  };

  useEffect(() => { load(); }, []);

  const clearAll = async () => {
    Alert.alert("Clear history?", "This will remove all history items.", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear", style: "destructive", onPress: async () => {
        const userId = await getItem(STORAGE_KEYS.USER_ID);
        await clearHistory(userId);
        setItems([]);
        setState("empty");
      }}
    ]);
  };

  return (
    <Screen
      title="History"
      right={items.length ? (
        <TouchableOpacity onPress={clearAll}><Text style={styles.link}>Clear</Text></TouchableOpacity>
      ) : null}
    >
      <ScreenState
        state={state}
        message={state === "empty" ? "No history yet." : state === "error" ? errorMsg : undefined}
        onRetry={load}
      >
        <FlatList
          data={items}
          keyExtractor={(x) => String(x.id)}
          renderItem={({ item }) => (
            <VideoCard item={item.video} onPress={() => navigation.navigate("VideoDetail", { video: item.video })} />
          )}
          showsVerticalScrollIndicator={false}
        />
      </ScreenState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  link: { color: COLORS.danger, fontWeight: "900", fontSize: 16 }
});
