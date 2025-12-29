import React, { useMemo } from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import AppButton from "./AppButton";
import { SPACING } from "../theme/spacing";
import { useAppTheme } from "../theme/ThemeProvider";

export default function ScreenState({
  state, // "loading" | "error" | "empty" | "ready"
  title,
  message,
  onRetry,
  children
}) {
  const { colors } = useAppTheme();
  const t = useMemo(() => createStyles(colors), [colors]);

  if (state === "ready") return children;

  return (
    <View style={t.wrap}>
      {state === "loading" && <ActivityIndicator size="large" color={colors.primary} />}
      <Text style={t.title}>{title || defaultTitle(state)}</Text>
      {!!message && <Text style={t.msg}>{message}</Text>}
      {state === "error" && !!onRetry && (
        <AppButton title="Retry" onPress={onRetry} style={{ marginTop: SPACING.lg, width: 180 }} />
      )}
    </View>
  );
}

function defaultTitle(state) {
  if (state === "loading") return "Loading…";
  if (state === "error") return "Something went wrong";
  if (state === "empty") return "Nothing here";
  return "";
}

const createStyles = (colors) =>
  StyleSheet.create({
    wrap: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: SPACING.xl,
      backgroundColor: colors.bg
    },
    title: {
      color: colors.text,
      fontSize: 18,
      fontWeight: "900",
      marginTop: SPACING.md,
      textAlign: "center"
    },
    msg: {
      color: colors.muted,
      marginTop: SPACING.sm,
      textAlign: "center",
      lineHeight: 20,
      fontWeight: "700"
    }
  });
