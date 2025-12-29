import React from "react";
import { FlatList, TouchableOpacity, Text, StyleSheet, View } from "react-native";
import Screen from "../../../components/Screen";
import ScreenState from "../../../components/ScreenState";
import AppButton from "../../../components/AppButton";
import { usePlaylistsLogic } from "../logic/usePlaylistsLogic";
import { COLORS } from "../../../theme/colors";
import { SPACING } from "../../../theme/spacing";

export default function PlaylistsScreen({ navigation }) {
  const { state, errorMsg, playlists, reload, remove } = usePlaylistsLogic();

  return (
    <Screen
      title="Playlists"
      right={<TouchableOpacity onPress={() => navigation.navigate("CreateEditPlaylist")}><Text style={styles.link}>+ New</Text></TouchableOpacity>}
    >
      <ScreenState
        state={state}
        title={state === "error" ? "Playlists unavailable" : undefined}
        message={state === "error" ? errorMsg : state === "empty" ? "Create your first playlist." : undefined}
        onRetry={reload}
      >
        <FlatList
          data={playlists}
          keyExtractor={(x) => String(x.id)}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => navigation.navigate("PlaylistDetail", { playlist: item })}
              style={styles.card}
              activeOpacity={0.9}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{item.name}</Text>
                <Text style={styles.sub}>{item.visibility} • {item.description || "No description"}</Text>
              </View>
              <TouchableOpacity onPress={() => remove(item.id)} style={styles.del}>
                <Text style={styles.delTxt}>Delete</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 18 }}
        />
      </ScreenState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  link: { color: COLORS.primary, fontWeight: "900", fontSize: 16 },
  card: { flexDirection: "row", alignItems: "center", backgroundColor: COLORS.card, borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, padding: SPACING.md, marginBottom: SPACING.md },
  title: { color: COLORS.text, fontWeight: "900", fontSize: 16 },
  sub: { color: COLORS.muted, fontWeight: "700", marginTop: 6, maxWidth: "90%" },
  del: { backgroundColor: "rgba(255,77,109,0.15)", paddingHorizontal: 10, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: COLORS.border },
  delTxt: { color: COLORS.danger, fontWeight: "900" }
});
