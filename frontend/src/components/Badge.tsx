import React from "react";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { colors, radius, spacing } from "../theme";

type Props = {
  label: string;
  icon?: string;
  color?: string;
  bg?: string;
  style?: StyleProp<ViewStyle>;
};

export function Badge({ label, icon, color = colors.primary, bg = colors.primarySoft, style }: Props) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }, style]}>
      {icon ? <Text style={[styles.icon, { color }]}>{icon}</Text> : null}
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.full,
    alignSelf: "flex-start",
  },
  icon: { fontSize: 12 },
  text: { fontSize: 12, fontWeight: "700", letterSpacing: 0.2 },
});
