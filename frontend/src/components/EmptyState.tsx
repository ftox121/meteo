import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, spacing, typography } from "../theme";

type Props = {
  icon?: string;
  title: string;
  description?: string;
};

export function EmptyState({ icon = "✨", title, description }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xxxl * 2,
    paddingHorizontal: spacing.xl,
  },
  icon: { fontSize: 48, marginBottom: spacing.md },
  title: {
    ...typography.h3,
    color: colors.text,
    textAlign: "center",
    marginBottom: 6,
  },
  description: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: "center",
  },
});
