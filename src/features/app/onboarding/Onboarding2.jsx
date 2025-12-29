import React, { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import AppButton from "../../../components/AppButton";
import { SPACING } from "../../../theme/spacing";
import { useAppTheme } from "../../../theme/ThemeProvider";

export default function Onboarding2({ navigation }) {
  const { colors } = useAppTheme();
  const t = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={t.wrap}>
      <Text style={t.big}>Save & Playlist</Text>
      <Text style={t.small}>
        Save videos, build playlists, and keep history — all persisted to json-server.
      </Text>

      <View style={{ height: 24 }} />
      <AppButton title="Next" onPress={() => navigation.navigate("Onboarding3")} />
      <View style={{ height: 12 }} />
      <AppButton
        title="Skip"
        variant="danger"
        onPress={() => navigation.reset({ index: 0, routes: [{ name: "Auth" }] })}
      />
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    wrap: { flex: 1, backgroundColor: colors.bg, padding: SPACING.xl, justifyContent: "center" },
    big: { color: colors.text, fontWeight: "900", fontSize: 28, marginBottom: 12 },
    small: { color: colors.muted, fontWeight: "700", lineHeight: 20 }
  });
