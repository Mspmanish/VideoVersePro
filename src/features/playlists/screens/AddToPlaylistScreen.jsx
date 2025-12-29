import React, { useEffect, useMemo, useState } from "react";
import { FlatList, TouchableOpacity, Text, StyleSheet, View } from "react-native";
import Screen from "../../../components/Screen";
import ScreenState from "../../../components/ScreenState";
import AppButton from "../../../components/AppButton";
import { COLORS } from "../../../theme/colors";
import { SPACING } from "../../../theme/spacing";
import { getItem } from "../../../storage/storage";
import { STORAGE_KEYS } from "../../../storage/keys";
import { listPlaylists, addItem } from "../services/playlists.service";

export default function AddToPlaylistScreen({ route, navigation }) {
  const videoId = route.params?.videoId;
  const [state, setState] = useState("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [playlists, setPlaylists] = useState([]);
  const [selected, setSelected] = useState({});
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setState("loading"); setErrorMsg("");
    try {
      const userId = await getItem(STORAGE_KEYS.USER_ID);
      if (!userId) throw new Error("Not logged in");
      const list = await listPlaylists(userId);
      setPlaylists(list);
      setState(list.length ? "ready" : "empty");
    } catch {
      setState("error"); setErrorMsg("Server down or not logged in.");
    }
  };

  useEffect(() => { load(); }, []);

  const toggle = (id) => setSelected((p) => ({ ...p, [id]: !p[id] }));

  const submit = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const ids = Object.keys(selected).filter((k) => selected[k]);
      await Promise.all(ids.map((pid) => addItem(pid, videoId)));
      navigation.goBack();
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen title="Add to Playlist">
      <ScreenState
        state={state}
        message={state === "empty" ? "Create a playlist first." : state === "error" ? errorMsg : undefined}
        onRetry={load}
      >
        <FlatList
          data={playlists}
          keyExtractor={(x) => String(x.id)}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => toggle(item.id)} style={styles.row} activeOpacity={0.9}>
              <Text style={styles.rowTxt}>{item.name}</Text>
              <Text style={styles.rowTxt}>{selected[item.id] ? "✓" : ""}</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ paddingBottom: 18 }}
          showsVerticalScrollIndicator={false}
        />

        {state === "ready" && (
          <AppButton title="Add Selected" loading={saving} onPress={submit} />
        )}
      </ScreenState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: COLORS.card, borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, padding: SPACING.md, marginBottom: SPACING.md },
  rowTxt: { color: COLORS.text, fontWeight: "900" }
});
