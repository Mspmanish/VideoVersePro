import React, { useMemo } from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import { SPACING } from "../theme/spacing";
import { useAppTheme } from "../theme/ThemeProvider";

export default function AppInput({
  label,
  error,
  containerStyle,
  style,
  ...props
}) {
  const { colors } = useAppTheme();
  const t = useMemo(() => createStyles(colors), [colors]);

  const showError = Boolean(error);

  return (
    <View style={[t.wrap, containerStyle]}>
      {!!label && <Text style={t.label}>{label}</Text>}

      <View style={[t.field, showError && t.fieldErr]}>
        <TextInput
          {...props}
          style={[t.input, style]}
          placeholderTextColor={colors.muted}
        />
      </View>

      {!!error && <Text style={t.err}>{String(error)}</Text>}
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    wrap: { marginBottom: 12 },

    label: {
      color: colors.text,
      fontWeight: "900",
      marginBottom: 8
    },

    field: {
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.mode === "light" ? "#F7F8FB" : "rgba(255,255,255,0.03)", // ✅ input bg
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 12
    },

    fieldErr: {
      borderColor: colors.danger,
      backgroundColor: colors.mode === "light" ? "#FFF5F6" : "rgba(255,77,109,0.08)"
    },

    input: {
      color: colors.text,
      fontWeight: "800",
      padding: 0, // ✅ removes extra height on Android
      margin: 0
    },

    err: {
      marginTop: 6,
      color: colors.danger,
      fontWeight: "900"
    }
  });
