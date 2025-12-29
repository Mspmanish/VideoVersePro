import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, ScrollView } from "react-native";
import Screen from "../../../components/Screen";
import ScreenState from "../../../components/ScreenState";
import AppInput from "../../../components/AppInput";
import AppButton from "../../../components/AppButton";
import VideoCard from "../../../components/VideoCard";
import { useSearchLogic } from "../logic/useSearchLogic";
import { COLORS } from "../../../theme/colors";
import { SPACING } from "../../../theme/spacing";
import { Formik } from "formik";
import { filterSchema } from "../../../utils/validators";

function highlight(text, q) {
  if (!q) return <Text style={{ color: COLORS.text, fontWeight: "900" }}>{text}</Text>;
  const s = String(text);
  const idx = s.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <Text style={{ color: COLORS.text, fontWeight: "900" }}>{s}</Text>;
  const before = s.slice(0, idx);
  const mid = s.slice(idx, idx + q.length);
  const after = s.slice(idx + q.length);
  return (
    <Text style={{ color: COLORS.text, fontWeight: "900" }}>
      {before}
      <Text style={{ color: COLORS.primary }}>{mid}</Text>
      {after}
    </Text>
  );
}

export default function SearchScreen({ navigation }) {
  const {
    state, errorMsg, filtered, trending,
    query, setQueryDebounced, saveHistory,
    sort, setSort,
    filters, setFilters,
    authorsList,
    history, clearHistory, deleteHistoryItem
  } = useSearchLogic();

  const [openFilters, setOpenFilters] = useState(false);

  const showTrending = !query?.trim();

  return (
    <Screen
      title="Search"
      right={
        <TouchableOpacity onPress={() => setOpenFilters(true)} style={styles.pill}>
          <Text style={styles.pillTxt}>Filter</Text>
        </TouchableOpacity>
      }
    >
      <AppInput
        label="Search"
        placeholder="title / author / description"
        onChangeText={(t) => setQueryDebounced(t)}
      />

      <View style={styles.sortRow}>
        {["Most Viewed", "Latest UploadTime", "Duration short -> long", "Author A -> Z"].map((s) => (
          <TouchableOpacity key={s} onPress={() => setSort(s)} style={[styles.sortChip, sort === s && styles.sortChipActive]}>
            <Text style={[styles.sortTxt, sort === s && { color: COLORS.primary }]} numberOfLines={1}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScreenState
        state={state}
        title={state === "error" ? "Search unavailable" : undefined}
        message={state === "error" ? errorMsg : undefined}
        onRetry={() => navigation.navigate("Home")}
      >
        {showTrending ? (
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.section}>Trending</Text>
            {trending.map((item) => (
              <VideoCard key={item.id} item={item} onPress={() => navigation.navigate("VideoDetail", { video: item })} />
            ))}

            <View style={{ height: 10 }} />
            <View style={styles.histHeader}>
              <Text style={styles.section}>Search History</Text>
              {!!history.length && (
                <TouchableOpacity onPress={clearHistory}>
                  <Text style={styles.link}>Clear all</Text>
                </TouchableOpacity>
              )}
            </View>

            {!history.length ? (
              <Text style={{ color: COLORS.muted, fontWeight: "700" }}>No history yet.</Text>
            ) : (
              history.map((h) => (
                <View key={h} style={styles.histRow}>
                  <TouchableOpacity style={{ flex: 1 }} onPress={() => { saveHistory(h); }}>
                    <Text style={styles.histTxt}>{h}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteHistoryItem(h)}>
                    <Text style={styles.del}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </ScrollView>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <VideoCard
                item={item}
                onPress={() => { saveHistory(query); navigation.navigate("VideoDetail", { video: item }); }}
                right={<View style={{ marginTop: 2 }}>{highlight(item.title, query)}</View>}
              />
            )}
            contentContainerStyle={{ paddingBottom: 18 }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </ScreenState>

      <Modal visible={openFilters} animationType="slide" onRequestClose={() => setOpenFilters(false)}>
        <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filters</Text>
            <TouchableOpacity onPress={() => setOpenFilters(false)}><Text style={styles.link}>Done</Text></TouchableOpacity>
          </View>

          <Formik
            initialValues={filters}
            validationSchema={filterSchema}
            onSubmit={(vals) => { setFilters(vals); setOpenFilters(false); }}
          >
            {({ values, setFieldValue, handleSubmit }) => (
              <ScrollView contentContainerStyle={{ padding: SPACING.xl }}>
                <Text style={styles.section}>Live</Text>
                <TouchableOpacity style={styles.rowBtn} onPress={() => setFieldValue("isLive", !values.isLive)}>
                  <Text style={styles.rowTxt}>isLive</Text>
                  <Text style={styles.rowTxt}>{values.isLive ? "ON" : "OFF"}</Text>
                </TouchableOpacity>

                <Text style={styles.section}>Duration</Text>
                {["all", "0-5", "5-15", "15+"].map((r) => (
                  <TouchableOpacity key={r} style={styles.rowBtn} onPress={() => setFieldValue("durationRange", r)}>
                    <Text style={styles.rowTxt}>{r}</Text>
                    <Text style={styles.rowTxt}>{values.durationRange === r ? "✓" : ""}</Text>
                  </TouchableOpacity>
                ))}

                <Text style={styles.section}>Views</Text>
                {["all", "0-1M", "1M-10M", "10M+"].map((r) => (
                  <TouchableOpacity key={r} style={styles.rowBtn} onPress={() => setFieldValue("viewsRange", r)}>
                    <Text style={styles.rowTxt}>{r}</Text>
                    <Text style={styles.rowTxt}>{values.viewsRange === r ? "✓" : ""}</Text>
                  </TouchableOpacity>
                ))}

                <Text style={styles.section}>Authors</Text>
                <View style={styles.chipsWrap}>
                  {authorsList.map((a) => {
                    const on = values.authors?.includes(a);
                    return (
                      <TouchableOpacity
                        key={a}
                        style={[styles.chip, on && { borderColor: COLORS.primary, backgroundColor: COLORS.chip }]}
                        onPress={() => {
                          const next = on ? values.authors.filter((x) => x !== a) : [...(values.authors || []), a];
                          setFieldValue("authors", next);
                        }}
                      >
                        <Text style={[styles.chipTxt, on && { color: COLORS.primary }]} numberOfLines={1}>{a}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={{ height: 16 }} />
                <AppButton title="Apply" onPress={handleSubmit} />
                <View style={{ height: 12 }} />
                <AppButton
                  title="Reset"
                  variant="danger"
                  onPress={() => {
                    setFilters({ isLive: false, durationRange: "all", viewsRange: "all", authors: [] });
                    setOpenFilters(false);
                  }}
                />
              </ScrollView>
            )}
          </Formik>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pill: { backgroundColor: COLORS.chip, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: COLORS.border },
  pillTxt: { color: COLORS.primary, fontWeight: "900" },

  sortRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 10 },
  sortChip: { borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 999, backgroundColor: COLORS.card, maxWidth: "48%" },
  sortChipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.chip },
  sortTxt: { color: COLORS.muted, fontWeight: "900", fontSize: 12 },

  section: { color: COLORS.text, fontWeight: "900", fontSize: 16, marginBottom: 10, marginTop: 8 },
  histHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  link: { color: COLORS.primary, fontWeight: "900" },
  histRow: { flexDirection: "row", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  histTxt: { color: COLORS.text, fontWeight: "800" },
  del: { color: COLORS.danger, fontWeight: "900", paddingHorizontal: 10 },

  modalHeader: { paddingTop: 50, paddingHorizontal: SPACING.xl, paddingBottom: 14, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  modalTitle: { color: COLORS.text, fontSize: 22, fontWeight: "900" },
  rowBtn: { flexDirection: "row", justifyContent: "space-between", borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, padding: 12, backgroundColor: COLORS.card, marginBottom: 10 },
  rowTxt: { color: COLORS.text, fontWeight: "800" },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chip: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 8, backgroundColor: COLORS.card, maxWidth: "48%" },
  chipTxt: { color: COLORS.muted, fontWeight: "900", fontSize: 12 }
});
