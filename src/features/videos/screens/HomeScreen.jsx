import React from "react";
import { View, FlatList, TouchableOpacity, Text, StyleSheet } from "react-native";
import Screen from "../../../components/Screen";
import ScreenState from "../../../components/ScreenState";
import VideoCard from "../../../components/VideoCard";
import { useHomeLogic } from "../logic/useHomeLogic";
import { COLORS } from "../../../theme/colors";
import { SPACING } from "../../../theme/spacing";

export default function HomeScreen({ navigation }) {
  const { state, errorMsg, visible, onEndReached, onRefresh, refreshing, reload, savedMap } = useHomeLogic();

  return (
    <Screen
      title="Home"
      right={
        <TouchableOpacity onPress={() => navigation.navigate("Playlists")} style={styles.pill}>
          <Text style={styles.pillTxt}>Playlists</Text>
        </TouchableOpacity>
      }
    >
      <ScreenState
        state={state}
        title={state === "error" ? "Catalog load failed" : undefined}
        message={state === "error" ? errorMsg : state === "empty" ? "No videos found." : undefined}
        onRetry={reload}
      >
        <FlatList
          data={visible}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <VideoCard
              item={item}
              onPress={() => navigation.navigate("VideoDetail", { video: item })}
              right={
                savedMap[item.id] ? (
                  <View style={styles.savedDot} />
                ) : null
              }
            />
          )}
          onEndReachedThreshold={0.3}
          onEndReached={onEndReached}
          refreshing={refreshing}
          onRefresh={onRefresh}
          contentContainerStyle={{ paddingBottom: 18 }}
          showsVerticalScrollIndicator={false}
        />
      </ScreenState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pill: { backgroundColor: COLORS.chip, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: COLORS.border },
  pillTxt: { color: COLORS.primary, fontWeight: "900" },
  savedDot: { width: 10, height: 10, borderRadius: 999, backgroundColor: COLORS.success, marginTop: 6 }
});
