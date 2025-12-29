import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Share, ScrollView } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import Video from "react-native-video";
import Toast from "react-native-toast-message";

import Screen from "../../../components/Screen";
import AppButton from "../../../components/AppButton";
import { SPACING } from "../../../theme/spacing";
import { formatViews, formatDate } from "../../../utils/formatters";
import { useVideoDetailLogic } from "../logic/useVideoDetailLogic";
import { useAppTheme } from "../../../theme/ThemeProvider";

function ActionChip({ icon, label, onPress, danger, disabled, colors, styles }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.chip,
        danger && styles.chipDanger,
        disabled && { opacity: 0.6 }
      ]}
    >
      <Ionicons name={icon} size={18} color={danger ? colors.danger : colors.text} />
      <Text style={[styles.chipTxt, danger && { color: colors.danger }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function VideoDetailScreen({ route, navigation }) {
  const video = route.params?.video;
  const [expanded, setExpanded] = useState(false);

  const { saving, savedEntry, toggleSave, playError, setPlayError, onPlaybackStart } =
    useVideoDetailLogic(video);

  const { colors } = useAppTheme();
  const t = useMemo(() => createStyles(colors), [colors]);

  const canPlay = Boolean(video?.videoUrl);

  const shareIt = async () => {
    try {
      await Share.share({
        message: `${video?.title || "Video"}\n${video?.videoUrl || ""}`
      });
    } catch {}
  };

  const onSave = async () => {
    try {
      const res = await toggleSave();
      const isUnsaved = res?.action === "unsaved";
      Toast.show({ type: "success", text1: isUnsaved ? "Removed from Saved" : "Saved!" });
    } catch (e) {
      Toast.show({ type: "error", text1: "Failed", text2: e?.message || "Server down?" });
    }
  };

  return (
    <Screen
      title="Video"
      right={
        <TouchableOpacity onPress={() => navigation.navigate("Report", { video })} style={t.headerBtn}>
          <Ionicons name="flag-outline" size={18} color={colors.danger} />
        </TouchableOpacity>
      }
    >
      {/* Player */}
      <View style={t.playerCard}>
        {canPlay ? (
          <Video
            source={{ uri: video?.videoUrl }}
            style={t.video}
            controls
            resizeMode="contain"
            onLoadStart={onPlaybackStart}
            onError={(e) => {
              console.log("VIDEO_URL:", video?.videoUrl);
              console.log("VIDEO_ERROR_RAW:", e);
              try {
                console.log("VIDEO_ERROR_JSON:", JSON.stringify(e, null, 2));
              } catch {}
              setPlayError("Playback failed. Try another video.");
            }}
          />
        ) : (
          <View style={[t.video, t.fallback]}>
            <Ionicons name="alert-circle-outline" size={22} color={colors.muted} />
            <Text style={t.fallbackTxt}>No valid video URL</Text>
          </View>
        )}
      </View>

      {!!playError && (
        <View style={t.errBox}>
          <Ionicons name="warning-outline" size={18} color={colors.danger} />
          <Text style={t.errTxt}>{playError}</Text>
        </View>
      )}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Title + meta */}
        <View style={t.infoBlock}>
          <Text style={t.title}>{video?.title || "Unknown"}</Text>

          <View style={t.metaRow}>
            <Text style={t.author}>{video?.author || "Unknown"}</Text>
            <View style={t.dot} />
            <Text style={t.meta}>{formatViews(video?.views || 0)} views</Text>
            <View style={t.dot} />
            <Text style={t.meta}>{formatDate(video?.uploadTime)}</Text>
          </View>

          <Text style={t.meta2}>Subscribers: {formatViews(video?.subscribers || 0)}</Text>

          {/* Action chips */}
          <View style={t.chipsRow}>
            <ActionChip
              icon={savedEntry ? "bookmark" : "bookmark-outline"}
              label={savedEntry ? "Saved" : "Save"}
              onPress={onSave}
              disabled={saving}
              danger={false}
              colors={colors}
              styles={t}
            />
            <ActionChip
              icon="share-social-outline"
              label="Share"
              onPress={shareIt}
              disabled={false}
              danger={false}
              colors={colors}
              styles={t}
            />
            <ActionChip
              icon="flag-outline"
              label="Report"
              onPress={() => navigation.navigate("Report", { video })}
              disabled={false}
              danger
              colors={colors}
              styles={t}
            />
          </View>
        </View>

        {/* Description */}
        <View style={t.card}>
          <View style={t.cardHead}>
            <Text style={t.section}>Description</Text>
            <TouchableOpacity onPress={() => setExpanded((x) => !x)} activeOpacity={0.9}>
              <Text style={t.link}>{expanded ? "Show less" : "Show more"}</Text>
            </TouchableOpacity>
          </View>

          <Text style={t.desc} numberOfLines={expanded ? 0 : 4}>
            {video?.description || "No description."}
          </Text>
        </View>

        {/* Primary actions */}
        <View style={t.card}>
          <AppButton
            title="Add to Playlist"
            onPress={() => navigation.navigate("AddToPlaylist", { videoId: video.id })}
          />
          <View style={{ height: 12 }} />
          <AppButton title="Watch History" onPress={() => navigation.navigate("History")} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    headerBtn: {
      width: 40,
      height: 40,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.mode === "light" ? "rgba(15,23,42,0.04)" : "rgba(255,255,255,0.03)"
    },

    playerCard: {
      width: "100%",
      height: 220,
      borderRadius: 18,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card
    },
    video: { width: "100%", height: "100%" },
    fallback: { alignItems: "center", justifyContent: "center", gap: 8 },
    fallbackTxt: { color: colors.muted, fontWeight: "900" },

    errBox: {
      marginTop: 10,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: "rgba(255,77,109,0.35)",
      backgroundColor: "rgba(255,77,109,0.10)",
      flexDirection: "row",
      alignItems: "center",
      gap: 8
    },
    errTxt: { color: colors.danger, fontWeight: "900", flex: 1 },

    infoBlock: { marginTop: 14, paddingHorizontal: 2 },

    title: { color: colors.text, fontWeight: "900", fontSize: 18, lineHeight: 22 },
    metaRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", marginTop: 8 },
    author: { color: colors.text, fontWeight: "900" },
    meta: { color: colors.muted, fontWeight: "700" },
    meta2: { color: colors.muted, fontWeight: "700", marginTop: 6 },

    dot: {
      width: 4,
      height: 4,
      borderRadius: 99,
      backgroundColor: colors.muted,
      marginHorizontal: 8,
      opacity: 0.7
    },

    chipsRow: { flexDirection: "row", gap: 10, marginTop: 14, flexWrap: "wrap" },

    chip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.mode === "light" ? "rgba(15,23,42,0.04)" : "rgba(255,255,255,0.03)"
    },
    chipDanger: {
      borderColor: "rgba(255,77,109,0.35)",
      backgroundColor: "rgba(255,77,109,0.08)"
    },
    chipTxt: { color: colors.text, fontWeight: "900" },

    card: {
      marginTop: 14,
      backgroundColor: colors.card,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      padding: SPACING.xl
    },
    cardHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },

    section: { color: colors.text, fontWeight: "900", fontSize: 16 },
    link: { color: colors.primary, fontWeight: "900" },
    desc: { color: colors.muted, fontWeight: "700", lineHeight: 20, marginTop: 10 }
  });
