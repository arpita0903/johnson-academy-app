import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Image,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import Icon from "react-native-vector-icons/MaterialIcons";
import { queryKeys } from "../../../config/queryKeys";
import { useAppContext } from "../../../context/AppContext";
import { useTheme } from "../../../context/ThemeContext";
import { ThemeColors } from "../../../theme/colors";
import { ScreenGradientBackground } from "../../../shared/components/ScreenGradientBackground";
import { MonthPickerModal } from "../../../shared/components/MonthPickerModal";
import { useRefreshOnFocus } from "../../../shared/hooks/useRefreshOnFocus";
import {
  getLeaderboardErrorMessage,
  getStudentLeaderboard,
} from "../../../services/leaderboard";
import {
  LeaderboardParams,
  LeaderboardRow,
  LeaderboardScope,
} from "../../../types/leaderboard";

const SCOPES: { value: LeaderboardScope; label: string }[] = [
  { value: "class", label: "Class wise" },
  { value: "branch", label: "Branch wise" },
  { value: "instrument", label: "Instrument wise" },
  { value: "overall", label: "Overall" },
];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part.charAt(0).toUpperCase());
  return letters.join("") || "?";
}

function rankAccent(rank: number): string | undefined {
  if (rank === 1) return "#E8A317";
  if (rank === 2) return "#8E9AAB";
  if (rank === 3) return "#C47B4A";
  return undefined;
}

const LeaderboardScreen = () => {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);
  const { userId } = useAppContext();
  const listRef = useRef<FlatList<LeaderboardRow>>(null);
  useRefreshOnFocus();

  const [scope, setScope] = useState<LeaderboardScope>("class");
  const [classId, setClassId] = useState<string | undefined>();
  const [month, setMonth] = useState<string | undefined>();
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);

  const params = useMemo<LeaderboardParams>(
    () => ({
      scope,
      ...(scope === "class" && classId ? { classId } : {}),
      ...(month ? { month } : {}),
    }),
    [scope, classId, month],
  );

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: queryKeys.studentLeaderboard(params),
    queryFn: () => getStudentLeaderboard(params),
  });

  const results = data?.results ?? [];
  const isSelf = (row: LeaderboardRow) =>
    row.isCurrentUser ||
    (userId != null && row.studentId === String(userId));

  const myIndex = results.findIndex(isSelf);

  const monthOptions = useMemo(
    () =>
      (data?.options.months ?? []).map((item) => ({
        label: item.label,
        value: item.month,
      })),
    [data?.options.months],
  );
  const selectedMonth = month ?? data?.month ?? null;

  const selectScope = (next: LeaderboardScope) => {
    setScope(next);
    setClassId(undefined);
  };

  const jumpToMe = () => {
    if (myIndex < 0) return;
    listRef.current?.scrollToIndex({ index: myIndex, viewPosition: 0.35 });
  };

  const subfilters =
    scope === "class" && (data?.options.classes.length ?? 0) > 1
      ? data?.options.classes.map((item) => ({
          key: item.classId,
          label: item.className,
          selected: data.selected.classId === item.classId,
          onPress: () => setClassId(item.classId),
        }))
      : undefined;

  const renderRow = ({ item }: { item: LeaderboardRow }) => {
    const mine = isSelf(item);
    const accent = rankAccent(item.rank);
    return (
      <View
        style={[styles.row, mine && styles.rowMine]}
        accessibilityRole="text"
        accessibilityLabel={`${item.rank}. ${item.studentName}${mine ? ", you" : ""}, ${item.totalScore} out of 30`}
      >
        <Text style={[styles.rank, accent ? { color: accent } : null]}>
          {item.rank}
        </Text>
        {item.profilePicture ? (
          <Image source={{ uri: item.profilePicture }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarInitials}>{initials(item.studentName)}</Text>
          </View>
        )}
        <View style={styles.identity}>
          <View style={styles.nameLine}>
            <Text style={styles.name} numberOfLines={1}>
              {item.studentName}
            </Text>
            {mine ? <Text style={styles.youBadge}>You</Text> : null}
          </View>
          <Text style={styles.meta} numberOfLines={1}>
            {item.className} · {item.instrument}
          </Text>
        </View>
        <View style={styles.scoreBlock}>
          <Text style={styles.score}>
            {item.totalScore}
            <Text style={styles.scoreMax}>/30</Text>
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <ScreenGradientBackground isDark={isDark} />
      <View style={styles.body}>
        <Text style={styles.fieldLabel}>Month</Text>
        <TouchableOpacity
          style={styles.monthSelect}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={`Leaderboard month ${data?.monthLabel ?? "last month"}`}
          onPress={() => setMonthPickerOpen(true)}
        >
          <Icon name="calendar-month" size={18} color={colors.primary} />
          <Text style={styles.monthSelectText} numberOfLines={1}>
            {data?.monthLabel ?? "Last month"}
          </Text>
          <Icon
            name="keyboard-arrow-down"
            size={22}
            color={isDark ? "rgba(148, 163, 184, 0.9)" : "rgba(71, 85, 105, 0.95)"}
          />
        </TouchableOpacity>

        <ScrollView
          horizontal
          style={styles.chipScroll}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {SCOPES.map((item) => {
            const selected = item.value === scope;
            return (
              <TouchableOpacity
                key={item.value}
                activeOpacity={0.82}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${item.label} leaderboard`}
                onPress={() => selectScope(item.value)}
                style={[styles.chip, selected && styles.chipActive]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {subfilters ? (
          <ScrollView
            horizontal
            style={styles.chipScroll}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.subChipRow}
          >
            {subfilters.map((item) => (
              <TouchableOpacity
                key={item.key}
                activeOpacity={0.82}
                accessibilityRole="button"
                accessibilityState={{ selected: item.selected }}
                onPress={item.onPress}
                style={[styles.chip, item.selected && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, item.selected && styles.chipTextActive]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : null}

        {data && !isError && data.viewer.rank != null ? (
          <View style={styles.summary}>
            <View style={styles.summaryText}>
              <Text style={styles.summaryEyebrow}>Your rank</Text>
              <Text style={styles.summaryTitle} numberOfLines={1}>
                #{data.viewer.rank} · {data.viewer.totalScore}/30
              </Text>
              <Text style={styles.summaryMeta} numberOfLines={1}>
                {data.scopeLabel}
              </Text>
            </View>
            {myIndex >= 0 ? (
              <TouchableOpacity
                style={styles.jump}
                accessibilityRole="button"
                accessibilityLabel="Jump to my rank"
                onPress={jumpToMe}
              >
                <Icon name="my-location" size={16} color={colors.primary} />
                <Text style={styles.jumpLabel}>Find me</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        {data && !isError && data.viewer.rank == null && results.length > 0 ? (
          <Text style={styles.absentNote}>
            You don’t have a score for {data.monthLabel}.
          </Text>
        ) : null}

        {isLoading ? (
          <ActivityIndicator style={styles.loader} color={colors.primary} />
        ) : isError ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Couldn’t load the leaderboard</Text>
            <Text style={styles.emptyBody}>
              {getLeaderboardErrorMessage(error, "Please try again.")}
            </Text>
            <TouchableOpacity style={styles.retry} onPress={() => refetch()}>
              <Text style={styles.retryLabel}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            ref={listRef}
            style={styles.listView}
            data={results}
            keyExtractor={(item) => item.studentId}
            renderItem={renderRow}
            contentContainerStyle={
              results.length === 0 ? styles.emptyList : styles.list
            }
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={() => refetch()}
                tintColor={colors.primary}
              />
            }
            onScrollToIndexFailed={(info) => {
              listRef.current?.scrollToOffset({
                offset: Math.max(info.averageItemLength * info.index, 0),
                animated: true,
              });
            }}
            ListHeaderComponent={
              results.length > 0 ? (
                <View style={styles.tableHead}>
                  <Text style={[styles.headCell, styles.headRank]}>#</Text>
                  <View style={styles.headAvatar} />
                  <Text style={[styles.headCell, styles.headName]}>Student</Text>
                  <Text style={[styles.headCell, styles.headScore]}>Score</Text>
                </View>
              ) : null
            }
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>No scores for {data?.monthLabel ?? "this month"}</Text>
                <Text style={styles.emptyBody}>
                  {data?.scopeLabel ?? "This view"} has no scored monthly review
                  yet.
                </Text>
              </View>
            }
            ListFooterComponent={
              data?.truncated ? (
                <Text style={styles.footerNote}>
                  Showing the top 100 of {data.totalResults}. Your row stays in
                  the list when you rank outside it.
                </Text>
              ) : null
            }
          />
        )}
      </View>
      <MonthPickerModal
        visible={monthPickerOpen}
        onClose={() => setMonthPickerOpen(false)}
        months={monthOptions}
        selectedMonth={selectedMonth}
        onSelectMonth={setMonth}
        title="Leaderboard month"
      />
    </SafeAreaView>
  );
};

const createStyles = (colors: ThemeColors, isDark: boolean) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: "transparent",
    },
    body: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 16,
    },
    chipScroll: {
      flexGrow: 0,
      flexShrink: 0,
      marginBottom: 8,
    },
    chipRow: {
      flexGrow: 0,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    subChipRow: {
      flexGrow: 0,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    chip: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 999,
      borderWidth: 1.5,
      borderColor: isDark
        ? "rgba(148, 163, 184, 0.35)"
        : "rgba(148, 163, 184, 0.45)",
      backgroundColor: isDark
        ? "rgba(15, 23, 42, 0.55)"
        : "rgba(255, 255, 255, 0.92)",
    },
    chipActive: {
      borderColor: colors.primary,
      backgroundColor: isDark
        ? `${String(colors.primary)}22`
        : `${String(colors.primary)}18`,
    },
    chipText: {
      fontSize: 13,
      fontWeight: "700",
      color: isDark ? "#CBD5E1" : "#475569",
    },
    chipTextActive: {
      color: colors.primary,
    },
    fieldLabel: {
      fontSize: 12,
      fontWeight: "800",
      letterSpacing: 0.4,
      textTransform: "uppercase",
      marginBottom: 8,
      color: colors.textMuted,
    },
    monthSelect: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      minHeight: 44,
      marginBottom: 12,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: isDark
        ? "rgba(148, 163, 184, 0.35)"
        : "rgba(148, 163, 184, 0.45)",
      backgroundColor: isDark
        ? "rgba(15, 23, 42, 0.55)"
        : "rgba(255, 255, 255, 0.92)",
    },
    monthSelectText: {
      flex: 1,
      fontSize: 15,
      fontWeight: "800",
      color: isDark ? "#F8FAFC" : "#0f172a",
    },
    summary: {
      marginTop: 4,
      marginBottom: 10,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 14,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: isDark ? "rgba(255, 107, 53, 0.45)" : "rgba(255, 107, 53, 0.35)",
      backgroundColor: isDark
        ? "rgba(255, 107, 53, 0.12)"
        : "rgba(255, 107, 53, 0.1)",
    },
    summaryText: {
      flex: 1,
      minWidth: 0,
    },
    summaryEyebrow: {
      fontSize: 11,
      fontWeight: "800",
      letterSpacing: 0.6,
      textTransform: "uppercase",
      color: colors.primary,
    },
    summaryTitle: {
      marginTop: 4,
      fontSize: 18,
      fontWeight: "800",
      color: isDark ? "#F8FAFC" : "#0f172a",
    },
    summaryMeta: {
      marginTop: 4,
      fontSize: 13,
      fontWeight: "600",
      color: colors.textSecondary,
    },
    jump: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 8,
      borderRadius: 999,
      backgroundColor: isDark ? "rgba(15, 23, 42, 0.72)" : "rgba(255, 255, 255, 0.92)",
    },
    jumpLabel: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: "800",
    },
    absentNote: {
      marginTop: 4,
      marginBottom: 10,
      fontSize: 13,
      fontWeight: "600",
      color: colors.textSecondary,
    },
    loader: {
      marginTop: 48,
    },
    listView: {
      flex: 1,
    },
    list: {
      paddingBottom: 28,
    },
    emptyList: {
      flexGrow: 1,
    },
    tableHead: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingHorizontal: 12,
      paddingBottom: 6,
    },
    headCell: {
      fontSize: 11,
      fontWeight: "800",
      letterSpacing: 0.5,
      textTransform: "uppercase",
      color: colors.textMuted,
    },
    headRank: {
      width: 28,
    },
    headAvatar: {
      width: 40,
    },
    headName: {
      flex: 1,
    },
    headScore: {
      width: 72,
      textAlign: "right",
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingVertical: 12,
      paddingHorizontal: 12,
      marginBottom: 8,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: isDark ? "rgba(148, 163, 184, 0.24)" : colors.cardBorder,
      backgroundColor: isDark ? "rgba(15, 23, 42, 0.88)" : colors.card,
    },
    rowMine: {
      borderColor: colors.primary,
      borderWidth: 1.5,
      backgroundColor: isDark
        ? "rgba(255, 107, 53, 0.16)"
        : "rgba(255, 107, 53, 0.12)",
    },
    rank: {
      width: 28,
      fontSize: 16,
      fontWeight: "800",
      color: isDark ? "#F8FAFC" : "#0f172a",
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: isDark ? "#1e293b" : "#f1f5f9",
    },
    avatarFallback: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: isDark
        ? "rgba(255, 107, 53, 0.18)"
        : "rgba(255, 107, 53, 0.14)",
    },
    avatarInitials: {
      fontSize: 13,
      fontWeight: "800",
      color: colors.primary,
    },
    identity: {
      flex: 1,
      minWidth: 0,
    },
    nameLine: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    name: {
      flexShrink: 1,
      fontSize: 15,
      fontWeight: "800",
      color: isDark ? "#F8FAFC" : "#0f172a",
    },
    youBadge: {
      overflow: "hidden",
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 6,
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 0.4,
      textTransform: "uppercase",
      color: colors.primaryText,
      backgroundColor: colors.primary,
    },
    meta: {
      marginTop: 2,
      fontSize: 12,
      fontWeight: "600",
      color: colors.textSecondary,
    },
    scoreBlock: {
      width: 72,
      alignItems: "flex-end",
    },
    score: {
      fontSize: 16,
      fontWeight: "800",
      color: isDark ? "#F8FAFC" : "#0f172a",
    },
    scoreMax: {
      fontSize: 11,
      fontWeight: "700",
      color: colors.textMuted,
    },
    empty: {
      alignItems: "center",
      paddingHorizontal: 12,
      paddingTop: 28,
    },
    emptyTitle: {
      color: isDark ? "#F8FAFC" : colors.text,
      fontSize: 18,
      fontWeight: "800",
      textAlign: "center",
    },
    emptyBody: {
      marginTop: 8,
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 20,
      textAlign: "center",
    },
    retry: {
      marginTop: 16,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: colors.primary,
    },
    retryLabel: {
      color: colors.primaryText,
      fontWeight: "700",
    },
    footerNote: {
      marginTop: 4,
      marginBottom: 12,
      textAlign: "center",
      fontSize: 12,
      lineHeight: 18,
      fontWeight: "600",
      color: colors.textMuted,
    },
  });

export default LeaderboardScreen;
