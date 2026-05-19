import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { colors, radius, shadow, spacing, typography } from "../theme";

export function ProfileScreen() {
  const { user, logout } = useAuth();
  const initial = (user?.fullName || user?.email || "?").charAt(0).toUpperCase();

  return (
    <Screen scroll>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <Text style={styles.name}>{user?.fullName || "Без имени"}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <Card style={styles.infoCard}>
        <InfoRow label="Email" value={user?.email || "—"} />
        <View style={styles.divider} />
        <InfoRow label="Имя" value={user?.fullName || "Не указано"} />
        {user?.phone ? (
          <>
            <View style={styles.divider} />
            <InfoRow label="Телефон" value={user.phone} />
          </>
        ) : null}
      </Card>

      <Button title="Выйти из аккаунта" variant="danger" icon="↗" onPress={logout} />
    </Screen>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: "center", paddingVertical: spacing.xl, marginBottom: spacing.lg },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
    ...shadow.button,
  },
  avatarText: { color: "#fff", fontSize: 36, fontWeight: "800" },
  name: { ...typography.h2, color: colors.text },
  email: { ...typography.body, color: colors.textMuted, marginTop: 4 },
  infoCard: { padding: 0, marginBottom: spacing.xl, overflow: "hidden" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  rowLabel: { ...typography.body, color: colors.textMuted },
  rowValue: { ...typography.bodyStrong, color: colors.text, flexShrink: 1, textAlign: "right" },
  divider: { height: 1, backgroundColor: colors.border, marginHorizontal: spacing.lg },
});
