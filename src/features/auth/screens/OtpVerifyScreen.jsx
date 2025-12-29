import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { Formik } from "formik";
import AppInput from "../../../components/AppInput";
import AppButton from "../../../components/AppButton";
import { COLORS } from "../../../theme/colors";
import { SPACING } from "../../../theme/spacing";
import { otpSchema } from "../../../utils/validators";
import { useOtpLogic } from "../logic/useOtpLogic";

export default function OtpVerifyScreen({ navigation }) {
  const { seconds, canResend, resend, onSubmit, loading, serverError } = useOtpLogic(navigation);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.bg }} contentContainerStyle={{ padding: SPACING.xl }}>
      <Text style={styles.title}>OTP Verify</Text>
      <Text style={styles.sub}>Fake OTP: use <Text style={{ color: COLORS.text, fontWeight: "900" }}>123456</Text></Text>

      <Formik initialValues={{ otp: "" }} validationSchema={otpSchema} validateOnMount onSubmit={onSubmit}>
        {({ values, errors, touched, handleChange, handleSubmit, isValid }) => (
          <View style={{ marginTop: SPACING.lg }}>
            <AppInput label="OTP" value={values.otp} onChangeText={handleChange("otp")} keyboardType="number-pad" error={touched.otp && errors.otp} />

            {!!serverError && <Text style={styles.serverErr}>{serverError}</Text>}

            <AppButton title="Verify" loading={loading} disabled={!isValid || loading} onPress={handleSubmit} />

            <TouchableOpacity onPress={resend} disabled={!canResend} style={{ marginTop: 14 }}>
              <Text style={[styles.link, !canResend && { opacity: 0.6 }]}>
                Resend OTP {canResend ? "" : `in ${seconds}s`}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </Formik>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { color: COLORS.text, fontSize: 26, fontWeight: "900" },
  sub: { color: COLORS.muted, marginTop: 6, fontWeight: "700" },
  serverErr: { color: COLORS.danger, marginTop: 10, fontWeight: "900" },
  link: { color: COLORS.primary, fontWeight: "900", textAlign: "center" }
});
