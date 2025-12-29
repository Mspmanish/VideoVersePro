import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Appearance } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { darkColors, lightColors } from "./palette";

const THEME_KEY = "vv_theme_mode"; // "light" | "dark" | "system"

const ThemeContext = createContext(null);

function resolveColors(mode) {
  const sys = Appearance.getColorScheme(); // "dark" | "light"
  const finalMode = mode === "system" ? (sys || "dark") : mode;
  return finalMode === "light" ? lightColors : darkColors;
}

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState("system");
  const [systemScheme, setSystemScheme] = useState(Appearance.getColorScheme());

  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark" || saved === "system") setMode(saved);
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(THEME_KEY, mode).catch(() => {});
  }, [mode]);

  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemScheme(colorScheme);
    });
    return () => sub.remove();
  }, []);

  const colors = useMemo(() => resolveColors(mode), [mode, systemScheme]);

  const value = useMemo(() => ({ mode, setMode, colors }), [mode, colors]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useAppTheme must be used inside ThemeProvider");
  return ctx;
}
