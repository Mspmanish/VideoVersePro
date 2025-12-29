import React from "react";
import { FlatList, TouchableOpacity, Text, StyleSheet } from "react-native";
import Screen from "../../../components/Screen";
import ScreenState from "../../../components/ScreenState";
import VideoCard from "../../../components/VideoCard";
import { useSavedLogic } from "../logic/useSavedLogic";
import { COLORS } from "../../../theme/colors";

export default function SavedScreen({ navigation }) {
  const { state, errorMsg, items, reload, remove } = useSavedLogic();

  return (
    <Screen title="Saved">
      <ScreenState
        state={state}
        title={state === "error" ? "Saved unavailable" : undefined}
        message={state === "error" ? errorMsg : state === "empty" ? "No saved videos yet." : undefined}
        onRetry={reload}
      >
        <FlatList
          data={items}
          keyExtractor={(x) => String(x.savedId)}
          renderItem={({ item }) => (
            <VideoCard
              item={item.video}
              onPress={() => navigation.navigate("VideoDetail", { video: item.video })}
              right={
                <TouchableOpacity onPress={() => remove(item.savedId)} style={styles.remove}>
                  <Text style={styles.removeTxt}>Unsave</Text>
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
  remove: { backgroundColor: "rgba(255,77,109,0.15)", paddingHorizontal: 10, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: "rgba(255,255,255,0.10)" },
  removeTxt: { color: COLORS.danger, fontWeight: "900" }
});
