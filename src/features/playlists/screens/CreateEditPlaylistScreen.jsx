import React, { useMemo } from "react";
import { ScrollView, Text, StyleSheet, TouchableOpacity, View } from "react-native";
import { Formik } from "formik";
import Screen from "../../../components/Screen";
import AppInput from "../../../components/AppInput";
import AppButton from "../../../components/AppButton";
import { COLORS } from "../../../theme/colors";
import { SPACING } from "../../../theme/spacing";
import { playlistSchema } from "../../../utils/validators";
import { getItem } from "../../../storage/storage";
import { STORAGE_KEYS } from "../../../storage/keys";
import { createPlaylist, updatePlaylist } from "../services/playlists.service";

export default function CreateEditPlaylistScreen({ route, navigation }) {
  const editing = route.params?.playlist || null;

  const initial = useMemo(() => ({
    name: editing?.name || "",
    description: editing?.description || "",
    visibility: editing?.visibility || "private"
  }), [editing]);

  const submit = async (values, { setSubmitting, setStatus }) => {
    setStatus("");
    try {
      const userId = await getItem(STORAGE_KEYS.USER_ID);
      if (!userId) throw new Error("Not logged in");
      if (editing) await updatePlaylist(editing.id, userId, values);
      else await createPlaylist(userId, values);
      navigation.goBack();
    } catch (e) {
      setStatus(e?.message || "Server error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen title={editing ? "Edit Playlist" : "Create Playlist"}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Formik initialValues={initial} validationSchema={playlistSchema} validateOnMount onSubmit={submit}>
          {({ values, errors, touched, handleChange, handleSubmit, isValid, isSubmitting, status, setFieldValue }) => (
            <View>
              <AppInput label="Name" value={values.name} onChangeText={handleChange("name")} error={touched.name && errors.name} />
              <AppInput label="Description" value={values.description} onChangeText={handleChange("description")} error={touched.description && errors.description} />

              <Text style={styles.label}>Visibility</Text>
              {["private", "public"].map((v) => (
                <TouchableOpacity key={v} style={styles.rowBtn} onPress={() => setFieldValue("visibility", v)}>
                  <Text style={styles.rowTxt}>{v}</Text>
                  <Text style={styles.rowTxt}>{values.visibility === v ? "✓" : ""}</Text>
                </TouchableOpacity>
              ))}

              {!!status && <Text style={styles.err}>{status}</Text>}

              <AppButton title={editing ? "Save" : "Create"} loading={isSubmitting} disabled={!isValid || isSubmitting} onPress={handleSubmit} />
            </View>
          )}
        </Formik>
        <View style={{ height: 18 }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { color: COLORS.muted, fontWeight: "800", marginTop: 6, marginBottom: 10 },
  rowBtn: { flexDirection: "row", justifyContent: "space-between", borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, padding: 12, backgroundColor: COLORS.card, marginBottom: 10 },
  rowTxt: { color: COLORS.text, fontWeight: "800" },
  err: { color: COLORS.danger, fontWeight: "900", marginBottom: 10 }
});
