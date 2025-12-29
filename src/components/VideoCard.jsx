import React, { memo, useMemo } from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { SPACING } from "../theme/spacing";
import { formatViews, secondsToDuration, formatDate } from "../utils/formatters";
import { useAppTheme } from "../theme/ThemeProvider";

function VideoCard({ item, onPress, right }) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const duration = secondsToDuration(item?.durationSeconds || 0);
  const hasThumb = Boolean(item?.thumbnailUrl);

  return (
    <TouchableOpacity activeOpacity={0.88} onPress={onPress} style={styles.card}>
      {/* Thumbnail */}
      <View style={styles.thumbWrap}>
        {hasThumb ? (
          <Image source={{ uri: item.thumbnailUrl }} style={styles.thumb} />
        ) : (
          <View style={[styles.thumb, styles.thumbFallback]}>
            <Text style={styles.fallbackTxt}>No Preview</Text>
          </View>
        )}

        {/* Duration */}
        <View style={styles.durationPill}>
          <Text style={styles.pillTxt}>{duration}</Text>
        </View>

        {/* Live */}
        {item?.isLive ? (
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.liveTxt}>LIVE</Text>
          </View>
        ) : null}
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text numberOfLines={2} style={styles.title}>
          {item?.title || "Untitled"}
        </Text>

        <Text numberOfLines={1} style={styles.author}>
          {item?.author || "Unknown"}
        </Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaTxt}>{formatViews(item?.views || 0)} views</Text>
          {!!item?.uploadTime && (
            <>
              <View style={styles.dot} />
              <Text style={styles.metaTxt}>{formatDate(item.uploadTime)}</Text>
            </>
          )}
        </View>
      </View>

      {!!right && <View style={styles.rightSlot}>{right}</View>}
    </TouchableOpacity>
  );
}

export default memo(VideoCard);

const createStyles = (colors) =>
  StyleSheet.create({
    card: {
      flexDirection: "row",
      alignItems: "center",
      padding: SPACING.md,
      backgroundColor: colors.card,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: SPACING.md
    },

    thumbWrap: {
      width: 124,
      height: 76,
      borderRadius: 16,
      overflow: "hidden",
      backgroundColor: colors.mode === "light" ? "rgba(15,23,42,0.04)" : "rgba(255,255,255,0.04)",
      borderWidth: 1,
      borderColor: colors.mode === "light" ? "rgba(15,23,42,0.08)" : "rgba(255,255,255,0.06)"
    },
    thumb: { width: "100%", height: "100%" },

    thumbFallback: { alignItems: "center", justifyContent: "center" },
    fallbackTxt: { color: colors.muted, fontWeight: "900", fontSize: 11 },

    durationPill: {
      position: "absolute",
      right: 8,
      bottom: 8,
      backgroundColor: "rgba(0,0,0,0.70)",
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 999
    },
    pillTxt: { color: colors.white, fontSize: 11, fontWeight: "900" },

    livePill: {
      position: "absolute",
      left: 8,
      top: 8,
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.danger,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 999
    },
    liveDot: { width: 6, height: 6, borderRadius: 999, backgroundColor: colors.white, opacity: 0.9 },
    liveTxt: { color: colors.white, fontSize: 11, fontWeight: "900" },

    content: { flex: 1, paddingLeft: SPACING.md },
    title: { color: colors.text, fontWeight: "900", fontSize: 14, lineHeight: 18 },
    author: { color: colors.muted, marginTop: 6, fontWeight: "800", fontSize: 12 },

    metaRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
    metaTxt: { color: colors.muted, fontWeight: "700", fontSize: 12 },
    dot: {
      width: 4,
      height: 4,
      borderRadius: 99,
      backgroundColor: colors.muted,
      marginHorizontal: 8,
      opacity: 0.7
    },

    rightSlot: { paddingLeft: SPACING.sm, justifyContent: "center", alignItems: "center" }
  });
