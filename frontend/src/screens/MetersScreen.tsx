import React, { useCallback, useState } from "react";
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { Badge } from "../components/Badge";
import { EmptyState } from "../components/EmptyState";
import { api, getApiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Meter, RootStackParamList } from "../types";
import { colors, meterTypeStyles, radius, shadow, spacing, typography } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Meters">;

export function MetersScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [meters, setMeters] = useState<Meter[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  async function load(isRefresh = false) {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const response = await api.get<Meter[]>("/meters");
      setMeters(response.data);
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

  return (
    <Screen padded={false} edges={["bottom"]}>
      <FlatList
        data={meters}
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
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.greeting}>Привет 👋</Text>
                <Text style={styles.userName}>
                  {user?.fullName || user?.email?.split("@")[0] || "пользователь"}
                </Text>
              </View>
              <Pressable
                onPress={() => navigation.navigate("Profile")}
                style={styles.avatar}
              >
                <Text style={styles.avatarText}>
                  {(user?.fullName || user?.email || "?").charAt(0).toUpperCase()}
                </Text>
              </Pressable>
            </View>

            <Card style={styles.heroCard}>
              <Text style={styles.heroLabel}>Всего счётчиков</Text>
              <Text style={styles.heroValue}>{meters.length}</Text>
              <Pressable
                onPress={() => navigation.navigate("AddMeter")}
                style={styles.heroButton}
              >
                <Text style={styles.heroButtonText}>+ Добавить счётчик</Text>
              </Pressable>
            </Card>

            {meters.length > 0 ? (
              <Text style={styles.sectionTitle}>Ваши счётчики</Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          loading ? null : (
            <EmptyState
              icon="📋"
              title="Пока пусто"
              description="Добавьте первый счётчик, чтобы начать передавать показания"
            />
          )
        }
        renderItem={({ item }) => {
          const meta = meterTypeStyles[item.type];
          return (
            <Card
              onPress={() => navigation.navigate("MeterReadings", { meter: item })}
              style={styles.meterCard}
            >
              <View style={styles.meterRow}>
                <View style={[styles.meterIcon, { backgroundColor: meta.bg }]}>
                  <Text style={styles.meterIconText}>{meta.icon}</Text>
                </View>
                <View style={styles.meterInfo}>
                  <Text style={styles.meterTitle} numberOfLines={1}>
                    {item.title || meta.label}
                  </Text>
                  <Text style={styles.meterAddress} numberOfLines={1}>
                    {item.address}
                  </Text>
                  <View style={styles.meterMeta}>
                    <Badge label={meta.label} icon={meta.icon} color={meta.color} bg={meta.bg} />
                    <Text style={styles.meterSerial}>№ {item.serialNumber}</Text>
                  </View>
                </View>
                <Text style={styles.chevron}>›</Text>
              </View>
            </Card>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  header: { marginBottom: spacing.lg },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xl,
  },
  greeting: { ...typography.body, color: colors.textMuted },
  userName: { ...typography.h2, color: colors.text, marginTop: 2 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    ...shadow.button,
  },
  avatarText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  heroCard: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    ...shadow.button,
  },
  heroLabel: { color: "rgba(255,255,255,0.85)", fontSize: 13, fontWeight: "600", letterSpacing: 0.3 },
  heroValue: { color: "#fff", fontSize: 44, fontWeight: "800", marginTop: 4, marginBottom: spacing.lg },
  heroButton: {
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingVertical: 12,
    borderRadius: radius.md,
    alignItems: "center",
  },
  heroButtonText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  sectionTitle: {
    ...typography.label,
    color: colors.textMuted,
    textTransform: "uppercase",
    marginBottom: spacing.md,
  },
  meterCard: { marginBottom: spacing.md, padding: spacing.lg },
  meterRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  meterIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  meterIconText: { fontSize: 24 },
  meterInfo: { flex: 1, gap: 2 },
  meterTitle: { ...typography.h3, color: colors.text },
  meterAddress: { ...typography.caption, color: colors.textMuted, marginBottom: 6 },
  meterMeta: { flexDirection: "row", alignItems: "center", gap: spacing.sm, flexWrap: "wrap" },
  meterSerial: { ...typography.caption, color: colors.textFaint },
  chevron: { fontSize: 28, color: colors.textFaint, marginLeft: spacing.xs },
});
