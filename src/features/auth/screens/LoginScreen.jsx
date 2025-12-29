import React, { useState, useMemo } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch } from "react-native";
import { Formik } from "formik";
import Ionicons from "react-native-vector-icons/Ionicons";

import AppInput from "../../../components/AppInput";
import AppButton from "../../../components/AppButton";
import { SPACING } from "../../../theme/spacing";
import { loginSchema } from "../../../utils/validators";
import { useLoginLogic } from "../logic/useLoginLogic";
import { useAppTheme } from "../../../theme/ThemeProvider"; // ✅ add

function FieldError({ show, msg, color }) {
  if (!show || !msg) return null;
  return <Text style={[styles.errText, { color }]}>{msg}</Text>;
}

export default function LoginScreen({ navigation }) {
  const { onSubmit, loading, serverError, remember, setRemember, rememberEmail } = useLoginLogic(navigation);
  const [showPass, setShowPass] = useState(false);

  const { colors } = useAppTheme(); // ✅ theme colors

  // ✅ theme-based styles (so theme change re-renders)
  const t = useMemo(() => createStyles(colors), [colors]);

  return (
    <ScrollView
      style={[t.scroll, { backgroundColor: colors.bg }]}
      contentContainerStyle={t.page}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={t.container}>
        <Text style={t.title}>Welcome back</Text>
        <Text style={t.sub}>Login to continue</Text>

        <View style={t.card}>
          <Formik
            initialValues={{ email: rememberEmail || "", password: "" }}
            enableReinitialize
            validationSchema={loginSchema}
            validateOnMount
            validateOnBlur
            validateOnChange
            onSubmit={onSubmit}
          >
            {({ values, errors, touched, handleSubmit, isValid, setFieldValue, setFieldTouched }) => (
              <View>
                {/* Email */}
                <AppInput
                  label="Email"
                  value={values.email}
                  onChangeText={(tt) => {
                    setFieldTouched("email", true, false);
                    setFieldValue("email", tt.trim(), true);
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="name@example.com"
                />
                <FieldError show={touched.email} msg={errors.email} color={colors.danger} />

                {/* Password with eye inside */}
                <View style={t.inputWrap}>
                  <AppInput
                    label="Password"
                    value={values.password}
                    onChangeText={(tt) => {
                      setFieldTouched("password", true, false);
                      setFieldValue("password", tt, true);
                    }}
                    secureTextEntry={!showPass}
                    placeholder="••••••••"
                  />
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setShowPass((x) => !x)}
                    style={t.eyeInside}
                  >
                    <Ionicons
                      name={showPass ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color={colors.muted}
                    />
                  </TouchableOpacity>
                </View>
                <FieldError show={touched.password} msg={errors.password} color={colors.danger} />

                {/* Remember */}
                <View style={t.row}>
                  <Text style={[t.rowTxt, { color: colors.text }]}>Remember me</Text>
                  <Switch value={remember} onValueChange={setRemember} />
                </View>

                {!!serverError && <Text style={[t.serverErr, { color: colors.danger }]}>{serverError}</Text>}

                <AppButton
                  title="Login"
                  loading={loading}
                  disabled={!isValid || loading}
                  onPress={handleSubmit}
                  style={{ marginTop: 14 }}
                />

                <TouchableOpacity onPress={() => navigation.navigate("Forgot")} style={{ marginTop: 14 }}>
                  <Text style={[t.link, { color: colors.primary }]}>Forgot password?</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate("Register")} style={{ marginTop: 14 }}>
                  <Text style={[t.link, { color: colors.primary }]}>New here? Create account</Text>
                </TouchableOpacity>
              </View>
            )}
          </Formik>
        </View>
      </View>
    </ScrollView>
  );
}

// ✅ keep base styles, theme ones generated below
const styles = StyleSheet.create({
  errText: { fontWeight: "900", marginTop: 6, marginBottom: 2 }
});

const createStyles = (colors) =>
  StyleSheet.create({
    scroll: { flex: 1 },
    page: {
      padding: SPACING.xl,
      paddingBottom: 28,
      flexGrow: 1,
      justifyContent: "center"
    },
    container: {
      width: "100%",
      maxWidth: 420,
      alignSelf: "center"
    },
    title: { color: colors.text, fontSize: 28, fontWeight: "900", textAlign: "center" },
    sub: { color: colors.muted, marginTop: 6, fontWeight: "700", textAlign: "center" },

    card: {
      marginTop: 18,
      backgroundColor: colors.card,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      padding: SPACING.xl
    },

    inputWrap: { position: "relative" },
    eyeInside: {
      position: "absolute",
      right: 12,
      bottom: 14,
      width: 36,
      height: 36,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center"
    },

    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 10
    },
    rowTxt: { fontWeight: "800" },

    serverErr: { marginTop: 10, fontWeight: "900" },
    link: { fontWeight: "900", textAlign: "center" }
  });
