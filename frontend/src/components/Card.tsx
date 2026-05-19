import React from "react";
import { Pressable, StyleProp, StyleSheet, View, ViewProps, ViewStyle } from "react-native";
import { colors, radius, shadow, spacing } from "../theme";

type Props = ViewProps & {
  onPress?: () => void;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Card({ children, onPress, padded = true, style, ...rest }: Props) {
  const content = (
    <View style={[styles.card, padded && styles.padded, style]} {...rest}>
      {children}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [pressed && { transform: [{ scale: 0.99 }], opacity: 0.92 }]}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  padded: { padding: spacing.lg },
});
