import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { Formik } from "formik";
import Ionicons from "react-native-vector-icons/Ionicons";

import AppInput from "../../../components/AppInput";
import AppButton from "../../../components/AppButton";
import { SPACING } from "../../../theme/spacing";
import { registerSchema } from "../../../utils/validators";
import { useRegisterLogic } from "../logic/useRegisterLogic";
import { useAppTheme } from "../../../theme/ThemeProvider";

function FieldError({ show, msg, color }) {
  if (!show || !msg) return null;
  return <Text style={[base.errText, { color }]}>{msg}</Text>;
}

export default function RegisterScreen({ navigation }) {
  const { onSubmit, loading, serverError } = useRegisterLogic(navigation);
  const [showPass, setShowPass] = useState(false);
  const [showCpass, setShowCpass] = useState(false);

  const { colors } = useAppTheme();
  const t = useMemo(() => createStyles(colors), [colors]);

  return (
    <ScrollView
      style={[t.scroll, { backgroundColor: colors.bg }]}
      contentContainerStyle={t.page}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={t.container}>
        <Text style={t.title}>Create account</Text>
        <Text style={t.sub}>Register to continue</Text>

        <Formik
          initialValues={{
            name: "",
            email: "",
            phone: "",
            password: "",
            confirmPassword: "",
            terms: false
          }}
          validationSchema={registerSchema}
          validateOnMount
          validateOnBlur
          validateOnChange
          onSubmit={onSubmit}
        >
          {({ values, errors, touched, handleSubmit, isValid, setFieldValue, setFieldTouched }) => (
            <View style={t.form}>
              {/* Name */}
              <AppInput
                label="Full Name"
                value={values.name}
                onChangeText={(txt) => {
                  setFieldTouched("name", true, false);
                  setFieldValue("name", txt, true);
                }}
                autoCapitalize="words"
                placeholder="Your name"
              />
              <FieldError show={touched.name} msg={errors.name} color={colors.danger} />

              {/* Email */}
              <AppInput
                label="Email"
                value={values.email}
                onChangeText={(txt) => {
                  setFieldTouched("email", true, false);
                  setFieldValue("email", txt.trim(), true);
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="name@example.com"
              />
              <FieldError show={touched.email} msg={errors.email} color={colors.danger} />

              {/* Phone */}
              <AppInput
                label="Phone"
                value={values.phone}
                onChangeText={(txt) => {
                  const clean = String(txt).replace(/[^0-9]/g, "").slice(0, 10);
                  setFieldTouched("phone", true, false);
                  setFieldValue("phone", clean, true);
                }}
                keyboardType="number-pad"
                placeholder="10 digit number"
              />
              <FieldError show={touched.phone} msg={errors.phone} color={colors.danger} />

              {/* Password */}
              <View style={t.inputWrap}>
                <AppInput
                  label="Password"
                  value={values.password}
                  onChangeText={(txt) => {
                    setFieldTouched("password", true, false);
                    setFieldValue("password", txt, true);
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

              {/* Confirm Password */}
              <View style={t.inputWrap}>
                <AppInput
                  label="Confirm Password"
                  value={values.confirmPassword}
                  onChangeText={(txt) => {
                    setFieldTouched("confirmPassword", true, false);
                    setFieldValue("confirmPassword", txt, true);
                  }}
                  secureTextEntry={!showCpass}
                  placeholder="••••••••"
                />
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setShowCpass((x) => !x)}
                  style={t.eyeInside}
                >
                  <Ionicons
                    name={showCpass ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={colors.muted}
                  />
                </TouchableOpacity>
              </View>
              <FieldError show={touched.confirmPassword} msg={errors.confirmPassword} color={colors.danger} />

              {/* Terms */}
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                  setFieldTouched("terms", true, false);
                  setFieldValue("terms", !values.terms, true);
                }}
                style={t.termsRow}
              >
                <View style={[t.checkbox, values.terms && t.checkboxOn]}>
                  {values.terms ? <Ionicons name="checkmark" size={16} color={colors.white} /> : null}
                </View>
                <Text style={t.termsText}>I accept Terms & Conditions</Text>
              </TouchableOpacity>
              <FieldError show={touched.terms} msg={errors.terms} color={colors.danger} />

              {!!serverError && <Text style={[t.serverErr, { color: colors.danger }]}>{serverError}</Text>}

              <AppButton
                title="Register"
                loading={loading}
                disabled={!isValid || loading}
                onPress={handleSubmit}
                style={{ marginTop: 14 }}
              />

              <TouchableOpacity onPress={() => navigation.navigate("Login")} style={{ marginTop: 14 }}>
                <Text style={[t.link, { color: colors.primary }]}>Already have an account? Login</Text>
              </TouchableOpacity>
            </View>
          )}
        </Formik>
      </View>
    </ScrollView>
  );
}

const base = StyleSheet.create({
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
    container: { width: "100%", maxWidth: 420, alignSelf: "center" },

    title: { color: colors.text, fontSize: 28, fontWeight: "900", textAlign: "center" },
    sub: { color: colors.muted, marginTop: 6, fontWeight: "700", textAlign: "center" },

    form: {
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

    termsRow: { flexDirection: "row", alignItems: "center", marginTop: 10 },
    checkbox: {
      width: 20,
      height: 20,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 10
    },
    checkboxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
    termsText: { color: colors.text, fontWeight: "800" },

    serverErr: { marginTop: 10, fontWeight: "900" },
    link: { fontWeight: "900", textAlign: "center" }
  });
