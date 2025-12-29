import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Modal } from "react-native";
import { Formik } from "formik";
import Toast from "react-native-toast-message";

import Screen from "../../../components/Screen";
import ScreenState from "../../../components/ScreenState";
import AppInput from "../../../components/AppInput";
import AppButton from "../../../components/AppButton";
import { SPACING } from "../../../theme/spacing";
import { profileSchema } from "../../../utils/validators";
import { useProfileLogic } from "../logic/useProfileLogic";
import { pickFromCamera, pickFromGallery } from "../logic/avatarPicker.logic";
import { useAppTheme } from "../../../theme/ThemeProvider";

export default function ProfileScreen({ navigation }) {
  const { state, errorMsg, user, reload, logout, save } = useProfileLogic(navigation);

  const [avatarModal, setAvatarModal] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);

  const { colors } = useAppTheme();
  const t = useMemo(() => createStyles(colors), [colors]);

  return (
    <Screen
      title="Profile"
      right={
        <TouchableOpacity onPress={() => navigation.navigate("Settings")}>
          <Text style={t.link}>Settings</Text>
        </TouchableOpacity>
      }
    >
      <ScreenState state={state} message={state === "error" ? errorMsg : undefined} onRetry={reload}>
        {user && (
          <Formik
            initialValues={{
              name: user.name || "",
              phone: user.phone || "",
              avatarUrl: user.avatarUrl || "",
              bio: user.bio || "",
              dob: user.dob || "2000-01-01"
            }}
            enableReinitialize
            validationSchema={profileSchema}
            validateOnMount
            onSubmit={async (vals, { setSubmitting }) => {
              try {
                await save(vals);
                Toast.show({ type: "success", text1: "Profile updated" });
              } catch (e) {
                Toast.show({ type: "error", text1: "Failed", text2: e?.message || "Server down?" });
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ values, errors, touched, handleChange, handleSubmit, isValid, isSubmitting, setFieldValue }) => (
              <>
                <ScrollView showsVerticalScrollIndicator={false}>
                  {/* Header Card */}
                  <View style={t.headerCard}>
                    <TouchableOpacity activeOpacity={0.9} onPress={() => setAvatarModal(true)} style={t.avatarWrap}>
                      {values.avatarUrl ? (
                        <Image source={{ uri: values.avatarUrl }} style={t.avatar} />
                      ) : (
                        <View style={[t.avatar, t.avatarFallback]} />
                      )}
                      <View style={t.editBadge}>
                        <Text style={t.editBadgeTxt}>Edit</Text>
                      </View>
                    </TouchableOpacity>

                    <View style={{ flex: 1 }}>
                      <Text style={t.name}>{values.name || "Your name"}</Text>
                      <Text style={t.meta}>{user.email}</Text>

                      <View style={t.pillsRow}>
                        <View style={t.pill}>
                          <Text style={t.pillTxt}>Secure</Text>
                        </View>
                        <View style={t.pill}>
                          <Text style={t.pillTxt}>Synced</Text>
                        </View>
                      </View>
                    </View>
                  </View>

                  {/* Form Card */}
                  <View style={t.formCard}>
                    <AppInput label="Name" value={values.name} onChangeText={handleChange("name")} error={touched.name && errors.name} />

                    <AppInput label="Email" value={user.email} editable={false} />

                    <AppInput
                      label="Phone"
                      value={values.phone}
                      onChangeText={handleChange("phone")}
                      keyboardType="number-pad"
                      error={touched.phone && errors.phone}
                    />

                    <AppInput
                      label="Avatar (selected)"
                      value={values.avatarUrl}
                      editable={false}
                      error={touched.avatarUrl && errors.avatarUrl}
                    />

                    <AppInput label="Bio" value={values.bio} onChangeText={handleChange("bio")} error={touched.bio && errors.bio} />

                    <AppInput
                      label="DOB (YYYY-MM-DD)"
                      value={values.dob}
                      onChangeText={handleChange("dob")}
                      error={touched.dob && errors.dob}
                    />

                    <AppButton title="Save" loading={isSubmitting} disabled={!isValid || isSubmitting} onPress={handleSubmit} />
                    <View style={{ height: 12 }} />

                    {/* ✅ Logout opens confirmation modal */}
                    <AppButton title="Logout" variant="danger" onPress={() => setLogoutModal(true)} />
                  </View>

                  <View style={{ height: 24 }} />
                </ScrollView>

                {/* Avatar Modal */}
                <Modal visible={avatarModal} transparent animationType="fade" onRequestClose={() => setAvatarModal(false)}>
                  <TouchableOpacity style={t.backdrop} activeOpacity={1} onPress={() => setAvatarModal(false)}>
                    <TouchableOpacity activeOpacity={1} style={t.sheet}>
                      <Text style={t.sheetTitle}>Update Profile Photo</Text>

                      <AppButton
                        title="Open Camera"
                        onPress={async () => {
                          setAvatarModal(false);
                          await pickFromCamera((uri) => setFieldValue("avatarUrl", uri));
                        }}
                      />
                      <View style={{ height: 10 }} />
                      <AppButton
                        title="Choose from Gallery"
                        onPress={async () => {
                          setAvatarModal(false);
                          await pickFromGallery((uri) => setFieldValue("avatarUrl", uri));
                        }}
                      />
                      <View style={{ height: 10 }} />
                      <AppButton
                        title="Remove Photo"
                        variant="danger"
                        onPress={() => {
                          setAvatarModal(false);
                          setFieldValue("avatarUrl", "");
                        }}
                      />
                    </TouchableOpacity>
                  </TouchableOpacity>
                </Modal>

                {/* ✅ Logout Confirm Modal */}
                <Modal visible={logoutModal} transparent animationType="fade" onRequestClose={() => setLogoutModal(false)}>
                  <TouchableOpacity style={t.backdrop} activeOpacity={1} onPress={() => setLogoutModal(false)}>
                    <TouchableOpacity activeOpacity={1} style={t.confirmCard}>
                      <Text style={t.confirmTitle}>Logout?</Text>
                      <Text style={t.confirmMsg}>Are you sure you want to logout? You will need to login again.</Text>

                      <View style={t.confirmRow}>
                        <AppButton
                          title="Cancel"
                          variant="outline"
                          onPress={() => setLogoutModal(false)}
                          style={{ flex: 1 }}
                        />
                        <View style={{ width: 10 }} />
                        <AppButton
                          title="Logout"
                          variant="danger"
                          onPress={async () => {
                            setLogoutModal(false);
                            await logout();
                          }}
                          style={{ flex: 1 }}
                        />
                      </View>
                    </TouchableOpacity>
                  </TouchableOpacity>
                </Modal>
              </>
            )}
          </Formik>
        )}
      </ScreenState>
    </Screen>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    link: { color: colors.primary, fontWeight: "900", fontSize: 16 },

    headerCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      padding: SPACING.lg,
      marginBottom: SPACING.lg
    },

    avatarWrap: { marginRight: 14 },
    avatar: { width: 64, height: 64, borderRadius: 18, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
    avatarFallback: { opacity: 0.45 },

    editBadge: {
      position: "absolute",
      bottom: -6,
      right: -6,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: colors.mode === "light" ? "rgba(15,23,42,0.06)" : "rgba(255,255,255,0.06)",
      borderWidth: 1,
      borderColor: colors.border
    },
    editBadgeTxt: { color: colors.primary, fontWeight: "900", fontSize: 12 },

    name: { color: colors.text, fontWeight: "900", fontSize: 18 },
    meta: { color: colors.muted, fontWeight: "700", marginTop: 4 },

    pillsRow: { flexDirection: "row", gap: 10, marginTop: 10 },
    pill: {
      backgroundColor: colors.mode === "light" ? "rgba(15,23,42,0.06)" : "rgba(255,255,255,0.06)",
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 8
    },
    pillTxt: { color: colors.muted, fontWeight: "900", fontSize: 12 },

    formCard: {
      backgroundColor: colors.card,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      padding: SPACING.lg
    },

    backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" },

    sheet: {
      backgroundColor: colors.bg,
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,
      borderWidth: 1,
      borderColor: colors.border,
      padding: SPACING.xl
    },
    sheetTitle: { color: colors.text, fontWeight: "900", fontSize: 18, marginBottom: 14 },

    // ✅ Logout confirm card
    confirmCard: {
      backgroundColor: colors.card,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      padding: SPACING.xl,
      marginHorizontal: SPACING.xl,
      marginBottom: SPACING.xl
    },
    confirmTitle: { color: colors.text, fontWeight: "900", fontSize: 18 },
    confirmMsg: { color: colors.muted, fontWeight: "700", marginTop: 8, lineHeight: 20 },
    confirmRow: { flexDirection: "row", marginTop: 16 }
  });
