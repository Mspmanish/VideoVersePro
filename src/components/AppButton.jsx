import React, { useMemo } from "react";
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, View } from "react-native";
import { SPACING } from "../theme/spacing";
import { useAppTheme } from "../theme/ThemeProvider";

export default function AppButton({
  title,
  onPress,
  disabled,
  loading,
  variant = "primary", // primary | outline | danger | ghost
  style,
  leftIcon,
  rightIcon
}) {
  const { colors } = useAppTheme();
  const t = useMemo(() => createStyles(colors), [colors]);

  const isDisabled = Boolean(disabled || loading);

  const v = getVariantStyle(variant, colors);

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      disabled={isDisabled}
      style={[
        t.btn,
        { backgroundColor: v.bg, borderColor: v.border, opacity: isDisabled ? 0.55 : 1 },
        v.outline && t.btnOutline,
        style
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.txt} />
      ) : (
        <View style={t.row}>
          {!!leftIcon ? <View style={{ marginRight: 8 }}>{leftIcon}</View> : null}
          <Text style={[t.txt, { color: v.txt }]} numberOfLines={1}>
            {title}
          </Text>
          {!!rightIcon ? <View style={{ marginLeft: 8 }}>{rightIcon}</View> : null}
        </View>
      )}
    </TouchableOpacity>
  );
}

function getVariantStyle(variant, colors) {
  if (variant === "danger") {
    return { bg: colors.danger, border: "transparent", txt: colors.white, outline: false };
  }

  if (variant === "outline") {
    return {
      bg: "transparent",
      border: colors.border,
      txt: colors.text,
      outline: true
    };
  }

  if (variant === "ghost") {
    return {
      bg: colors.mode === "light" ? "rgba(15,23,42,0.04)" : "rgba(255,255,255,0.05)",
      border: "transparent",
      txt: colors.text,
      outline: false
    };
  }

  // primary
  return { bg: colors.primary, border: "transparent", txt: colors.white, outline: false };
}

const createStyles = (colors) =>
  StyleSheet.create({
    btn: {
      paddingVertical: SPACING.md,
      paddingHorizontal: SPACING.lg,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1
    },
    btnOutline: {
      borderWidth: 1
    },
    txt: {
      fontWeight: "900",
      fontSize: 14
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center"
    }
  });
