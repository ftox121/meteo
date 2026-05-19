import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { colors, radius, shadow, spacing, typography } from "../theme";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "md" | "lg";

type Props = {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  style?: StyleProp<ViewStyle>;
  fullWidth?: boolean;
};

export function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  icon,
  style,
  fullWidth = true,
}: Props) {
  const isDisabled = disabled || loading;

  const baseStyle: ViewStyle = {
    borderRadius: radius.md,
    paddingVertical: size === "lg" ? 16 : 13,
    paddingHorizontal: spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    alignSelf: fullWidth ? "stretch" : "flex-start",
  };

  const variantStyle: ViewStyle =
    variant === "primary"
      ? { backgroundColor: colors.primary, ...shadow.button }
      : variant === "secondary"
      ? { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }
      : variant === "danger"
      ? { backgroundColor: colors.dangerSoft }
      : { backgroundColor: "transparent" };

  const textColor =
    variant === "primary"
      ? "#ffffff"
      : variant === "danger"
      ? colors.danger
      : variant === "ghost"
      ? colors.primary
      : colors.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        baseStyle,
        variantStyle,
        isDisabled && { opacity: 0.5 },
        pressed && !isDisabled && { transform: [{ scale: 0.98 }], opacity: 0.92 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <View style={styles.row}>
          {icon ? <Text style={[styles.icon, { color: textColor }]}>{icon}</Text> : null}
          <Text style={[styles.text, { color: textColor, fontSize: size === "lg" ? 16 : 15 }]}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  icon: { fontSize: 16 },
  text: { ...typography.bodyStrong },
});
