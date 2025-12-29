import React, { useMemo } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Screen from "../../../components/Screen";
import ScreenState from "../../../components/ScreenState";
import { SPACING } from "../../../theme/spacing";
import { useSettingsLogic } from "../logic/useSettingsLogic";
import { useAppTheme } from "../../../theme/ThemeProvider";

export default function SettingsScreen({ navigation }) {
  const { state, errorMsg, settings, save } = useSettingsLogic();
  const { mode, setMode, colors } = useAppTheme();

  const t = useMemo(() => createStyles(colors), [colors]);

  const setTheme = async (theme) => {
    setMode(theme);
    try {
      await save({ theme });
    } catch {}
  };

  return (
    <Screen
      title="Settings"
      right={
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={t.link}>Back</Text>
        </TouchableOpacity>
      }
    >
      <ScreenState state={state} message={errorMsg || undefined}>
        <View style={{ gap: 10 }}>
          <Text style={t.section}>Theme</Text>

          {["light", "dark", "system"].map((th) => (
            <TouchableOpacity key={th} style={t.rowBtn} onPress={() => setTheme(th)}>
              <Text style={t.rowTxt}>{th}</Text>
              <Text style={t.rowTxt}>{mode === th ? "✓" : ""}</Text>
            </TouchableOpacity>
          ))}

          <Text style={t.section}>Autoplay</Text>
          <TouchableOpacity style={t.rowBtn} onPress={() => save({ autoplay: !settings.autoplay })}>
            <Text style={t.rowTxt}>{settings.autoplay ? "ON" : "OFF"}</Text>
            <Text style={t.rowTxt}>Toggle</Text>
          </TouchableOpacity>

          <Text style={t.section}>Data saver</Text>
          <TouchableOpacity style={t.rowBtn} onPress={() => save({ dataSaver: !settings.dataSaver })}>
            <Text style={t.rowTxt}>{settings.dataSaver ? "ON" : "OFF"}</Text>
            <Text style={t.rowTxt}>Toggle</Text>
          </TouchableOpacity>

          <Text style={t.section}>Language</Text>
          {["English", "Hinglish"].map((l) => (
            <TouchableOpacity key={l} style={t.rowBtn} onPress={() => save({ language: l })}>
              <Text style={t.rowTxt}>{l}</Text>
              <Text style={t.rowTxt}>{settings.language === l ? "✓" : ""}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScreenState>
    </Screen>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    link: { color: colors.primary, fontWeight: "900", fontSize: 16 },
    section: { color: colors.text, fontWeight: "900", fontSize: 16, marginTop: 10, marginBottom: 6 },

    rowBtn: {
      flexDirection: "row",
      justifyContent: "space-between",
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      padding: 12,
      backgroundColor: colors.card,
      marginBottom: 10
    },
    rowTxt: { color: colors.text, fontWeight: "800" }
  });
