import React, { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SPACING } from "../theme/spacing";
import { useAppTheme } from "../theme/ThemeProvider";

export default function Screen({ title, children, right }) {
  const { colors } = useAppTheme();
  const t = useMemo(() => createStyles(colors), [colors]);

  return (
    <SafeAreaView style={t.safe}>
      <View style={t.header}>
        <Text style={t.hTitle}>{title}</Text>
        {right ? <View>{right}</View> : null}
      </View>

      <View style={t.body}>{children}</View>
    </SafeAreaView>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },

    header: {
      paddingHorizontal: SPACING.xl,
      paddingTop: SPACING.lg,
      paddingBottom: SPACING.md,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      borderBottomWidth: 1,
      borderBottomColor: colors.border
    },

    hTitle: { color: colors.text, fontSize: 22, fontWeight: "900" },

    body: { flex: 1, paddingHorizontal: SPACING.xl }
  });
