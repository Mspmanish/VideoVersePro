import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { Formik } from "formik";
import Toast from "react-native-toast-message";
import Screen from "../../../components/Screen";
import AppInput from "../../../components/AppInput";
import AppButton from "../../../components/AppButton";
import { COLORS } from "../../../theme/colors";
import { SPACING } from "../../../theme/spacing";
import { reportSchema } from "../../../utils/validators";
import { getItem } from "../../../storage/storage";
import { STORAGE_KEYS } from "../../../storage/keys";
import { createReport } from "../services/report.service";

export default function ReportScreen({ route, navigation }) {
  const video = route.params?.video;

  const submit = async (values, { setSubmitting, resetForm, setStatus }) => {
    setStatus("");
    try {
      const userId = await getItem(STORAGE_KEYS.USER_ID);
      if (!userId) throw new Error("Not logged in");

      await createReport({
        userId,
        videoId: video?.id || "",
        reason: values.reason,
        comment: values.comment || "",
        email: values.email,
        screenshotUrl: values.screenshotUrl || ""
      });

      Toast.show({ type: "success", text1: "Report submitted" });
      resetForm();
      navigation.goBack();
    } catch (e) {
      setStatus(e?.message || "Server error");
      Toast.show({ type: "error", text1: "Failed", text2: "Server down?" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen title="Report Video">
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.meta}>{video?.title || "Unknown"}</Text>

        <Formik
          initialValues={{ reason: "Spam", comment: "", email: "", screenshotUrl: "" }}
          validationSchema={reportSchema}
          validateOnMount
          onSubmit={submit}
        >
          {({ values, errors, touched, handleChange, handleSubmit, isValid, isSubmitting, setFieldValue, status }) => (
            <View style={{ marginTop: 12 }}>
              <Text style={styles.label}>Reason</Text>
              {["Spam", "Copyright", "Violence", "Other"].map((r) => (
                <TouchableOpacity key={r} style={styles.rowBtn} onPress={() => setFieldValue("reason", r)}>
                  <Text style={styles.rowTxt}>{r}</Text>
                  <Text style={styles.rowTxt}>{values.reason === r ? "✓" : ""}</Text>
                </TouchableOpacity>
              ))}

              <AppInput label="Comment" value={values.comment} onChangeText={handleChange("comment")} error={touched.comment && errors.comment} />
              <AppInput label="Email" value={values.email} onChangeText={handleChange("email")} keyboardType="email-address" error={touched.email && errors.email} />
              <AppInput label="Screenshot URL (optional)" value={values.screenshotUrl} onChangeText={handleChange("screenshotUrl")} error={touched.screenshotUrl && errors.screenshotUrl} />

              {!!status && <Text style={styles.err}>{status}</Text>}

              <AppButton title="Submit Report" loading={isSubmitting} disabled={!isValid || isSubmitting} onPress={handleSubmit} />
            </View>
          )}
        </Formik>

        <View style={{ height: 18 }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: { color: COLORS.muted, fontWeight: "700" },
  label: { color: COLORS.muted, fontWeight: "800", marginTop: 6, marginBottom: 10 },
  rowBtn: { flexDirection: "row", justifyContent: "space-between", borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, padding: 12, backgroundColor: COLORS.card, marginBottom: 10 },
  rowTxt: { color: COLORS.text, fontWeight: "800" },
  err: { color: COLORS.danger, fontWeight: "900", marginBottom: 10 }
});
