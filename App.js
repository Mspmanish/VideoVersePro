import React from "react";
import { StatusBar } from "react-native";
import Toast from "react-native-toast-message";
import RootNavigator from "./src/navigation/RootNavigator";
import { ThemeProvider, useAppTheme } from "./src/theme/ThemeProvider";

function AppInner() {
  const { colors } = useAppTheme();

  return (
    <>
      <StatusBar barStyle={colors.mode === "light" ? "dark-content" : "light-content"} />
      <RootNavigator />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  );
}
