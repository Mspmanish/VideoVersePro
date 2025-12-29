import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { Formik } from "formik";
import AppInput from "../../../components/AppInput";
import AppButton from "../../../components/AppButton";
import { COLORS } from "../../../theme/colors";
import { SPACING } from "../../../theme/spacing";
import { forgotSchema } from "../../../utils/validators";
import { useForgotLogic } from "../logic/useForgotLogic";

export default function ForgotPasswordScreen({ navigation }) {
  const { onSubmit, loading } = useForgotLogic(navigation);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.bg }} contentContainerStyle={{ padding: SPACING.xl }}>
      <Text style={styles.title}>Forgot Password</Text>
      <Text style={styles.sub}>Fake flow — we validate email then go to OTP.</Text>

      <Formik initialValues={{ email: "" }} validationSchema={forgotSchema} validateOnMount onSubmit={onSubmit}>
        {({ values, errors, touched, handleChange, handleSubmit, isValid }) => (
          <View style={{ marginTop: SPACING.lg }}>
            <AppInput label="Email" value={values.email} onChangeText={handleChange("email")} keyboardType="email-address" error={touched.email && errors.email} />
            <AppButton title="Send OTP" loading={loading} disabled={!isValid || loading} onPress={handleSubmit} />
            <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 14 }}>
              <Text style={styles.link}>Back to login</Text>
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
  link: { color: COLORS.primary, fontWeight: "900", textAlign: "center" }
});
