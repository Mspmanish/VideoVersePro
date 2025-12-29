import React, { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import AppButton from "../../../components/AppButton";
import { SPACING } from "../../../theme/spacing";
import { setItem } from "../../../storage/storage";
import { STORAGE_KEYS } from "../../../storage/keys";
import { useAppTheme } from "../../../theme/ThemeProvider";

export default function Onboarding3({ navigation }) {
  const { colors } = useAppTheme();
  const t = useMemo(() => createStyles(colors), [colors]);

  const finish = async () => {
    await setItem(STORAGE_KEYS.ONBOARDING_DONE, true);
    navigation.reset({ index: 0, routes: [{ name: "Auth" }] });
  };

  return (
    <View style={t.wrap}>
      <Text style={t.big}>Ready to start</Text>
      <Text style={t.small}>
        Login/Register to create a session. If server is down, app shows graceful error UI (no crash).
      </Text>

      <View style={{ height: 24 }} />
      <AppButton title="Get Started" onPress={finish} />
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    wrap: { flex: 1, backgroundColor: colors.bg, padding: SPACING.xl, justifyContent: "center" },
    big: { color: colors.text, fontWeight: "900", fontSize: 28, marginBottom: 12 },
    small: { color: colors.muted, fontWeight: "700", lineHeight: 20 }
  });
