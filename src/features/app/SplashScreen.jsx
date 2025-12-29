import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { getItem, removeItem } from "../../storage/storage";
import { STORAGE_KEYS } from "../../storage/keys";
import { validateSession } from "./services/session.service";
import { useAppTheme } from "../../theme/ThemeProvider";

export default function SplashScreen({ navigation }) {
  const [msg, setMsg] = useState("Checking session…");
  const { colors } = useAppTheme();
  const t = useMemo(() => createStyles(colors), [colors]);

  useEffect(() => {
    const boot = async () => {
      try {
        const onboardingDone = await getItem(STORAGE_KEYS.ONBOARDING_DONE);
        if (!onboardingDone) {
          navigation.reset({ index: 0, routes: [{ name: "Onboarding" }] });
          return;
        }

        const token = await getItem(STORAGE_KEYS.TOKEN);
        const userId = await getItem(STORAGE_KEYS.USER_ID);

        if (!token || !userId) {
          navigation.reset({ index: 0, routes: [{ name: "Auth" }] });
          return;
        }

        setMsg("Validating session…");
        const ok = await validateSession(token);

        if (!ok) {
          await removeItem(STORAGE_KEYS.TOKEN);
          await removeItem(STORAGE_KEYS.USER_ID);
          navigation.reset({ index: 0, routes: [{ name: "Auth" }] });
          return;
        }

        navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] });
      } catch {
        // server down => allow login (no crash)
        navigation.reset({ index: 0, routes: [{ name: "Auth" }] });
      }
    };

    boot();
  }, [navigation]);

  return (
    <View style={t.wrap}>
      <Text style={t.logo}>🎬</Text>
      <Text style={t.title}>VideoVerse Pro</Text>
      <ActivityIndicator style={{ marginTop: 18 }} color={colors.primary} />
      <Text style={t.msg}>{msg}</Text>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    wrap: {
      flex: 1,
      backgroundColor: colors.bg,
      alignItems: "center",
      justifyContent: "center"
    },
    logo: { fontSize: 54 },
    title: { color: colors.text, fontWeight: "900", fontSize: 26, marginTop: 10 },
    msg: { color: colors.muted, marginTop: 10, fontWeight: "700" }
  });
