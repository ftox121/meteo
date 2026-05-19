import React, { useCallback, useState } from "react";
import { Alert, FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { EmptyState } from "../components/EmptyState";
import { api, getApiErrorMessage } from "../api/client";
import { Reading, RootStackParamList } from "../types";
import { colors, meterTypeStyles, radius, spacing, typography } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "MeterReadings">;

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MeterReadingsScreen({ navigation, route }: Props) {
  const { meter } = route.params;
  const meta = meterTypeStyles[meter.type];
  const [readings, setReadings] = useState<Reading[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  async function load(isRefresh = false) {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const response = await api.get<Reading[]>(`/meters/${meter.id}/readings`);
      setReadings(response.data);
    } catch (error) {
      Alert.alert("Не удалось загрузить", getApiErrorMessage(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const lastReading = readings.find((r) => r.finalValue);

  return (
    <Screen padded={false} edges={["bottom"]}>
      <FlatList
        data={readings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <View>
            <Card style={[styles.summary, { borderColor: meta.color }]}>
              <View style={styles.summaryHeader}>
                <View style={[styles.summaryIcon, { backgroundColor: meta.bg }]}>
                  <Text style={styles.summaryIconText}>{meta.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.summaryTitle} numberOfLines={1}>
                    {meter.title || meta.label}
                  </Text>
                  <Text style={styles.summaryAddress} numberOfLines={1}>
                    {meter.address}
                  </Text>
                </View>
              </View>

              <View style={styles.summaryDivider} />

              <View style={styles.summaryStats}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.statLabel}>Последнее</Text>
                  <Text style={styles.statValue}>
                    {lastReading?.finalValue || "—"}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.statLabel}>Всего</Text>
                  <Text style={styles.statValue}>{readings.length}</Text>
                </View>
              </View>
            </Card>

            <Button
              title="Передать показание по фото"
              icon="📸"
              onPress={() => navigation.navigate("UploadReading", { meterId: meter.id })}
              size="lg"
              style={{ marginBottom: spacing.xl }}
            />

            {readings.length > 0 ? (
              <Text style={styles.sectionTitle}>История</Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          loading ? null : (
            <EmptyState
              icon="📷"
              title="Ещё нет показаний"
              description="Сделайте фото счётчика — мы распознаем цифры автоматически"
            />
          )
        }
        renderItem={({ item }) => (
          <Card style={styles.readingCard}>
            <View style={styles.readingRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.readingValue}>
                  {item.finalValue || item.recognizedValue || "—"}
                </Text>
                <Text style={styles.readingDate}>{formatDate(item.takenAt)}</Text>
              </View>
              <View style={{ gap: 6, alignItems: "flex-end" }}>
                {item.finalValue ? (
                  <Badge label="Подтверждено" color={colors.success} bg={colors.successSoft} />
                ) : (
                  <Badge label="Черновик" color={colors.warning} bg={colors.warningSoft} />
                )}
                {item.correctedManually ? (
                  <Badge label="Правка" color={colors.textMuted} bg={colors.surfaceMuted} />
                ) : null}
              </View>
            </View>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  summary: { marginBottom: spacing.lg, padding: spacing.lg },
  summaryHeader: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  summaryIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryIconText: { fontSize: 26 },
  summaryTitle: { ...typography.h3, color: colors.text },
  summaryAddress: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  summaryDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  summaryStats: { flexDirection: "row", gap: spacing.lg },
  statLabel: {
    ...typography.label,
    color: colors.textMuted,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  statValue: { fontSize: 22, fontWeight: "800", color: colors.text },
  sectionTitle: {
    ...typography.label,
    color: colors.textMuted,
    textTransform: "uppercase",
    marginBottom: spacing.md,
  },
  readingCard: { marginBottom: spacing.sm + 2, padding: spacing.lg },
  readingRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  readingValue: { fontSize: 22, fontWeight: "800", color: colors.text },
  readingDate: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
});
