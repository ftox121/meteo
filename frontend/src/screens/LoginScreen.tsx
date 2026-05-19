import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { FormInput } from "../components/FormInput";
import { Button } from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../api/client";
import { RootStackParamList } from "../types";
import { colors, spacing, typography } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState("demo@example.com");
  const [password, setPassword] = useState("password123");
  const [loading, setLoading] = useState(false);

  async function submit() {
    try {
      setLoading(true);
      await login(email.trim(), password);
    } catch (error) {
      Alert.alert("Не удалось войти", getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen scroll edges={["top", "bottom"]}>
      <View style={styles.hero}>
        <View style={styles.logoBox}>
          <Text style={styles.logoIcon}>📊</Text>
        </View>
        <Text style={styles.title}>С возвращением</Text>
        <Text style={styles.subtitle}>
          Войди, чтобы продолжить отслеживать показания счётчиков
        </Text>
      </View>

      <View style={styles.form}>
        <FormInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@example.com"
        />
        <FormInput
          label="Пароль"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
        />
        <Button title="Войти" onPress={submit} loading={loading} size="lg" icon="→" />
      </View>

      <Pressable onPress={() => navigation.navigate("Register")} style={styles.footer}>
        <Text style={styles.footerText}>
          Нет аккаунта? <Text style={styles.footerAccent}>Создать</Text>
        </Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    paddingVertical: spacing.xxxl,
  },
  logoBox: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  logoIcon: { fontSize: 36 },
  title: {
    ...typography.h1,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: "center",
    paddingHorizontal: spacing.xl,
  },
  form: { marginTop: spacing.lg },
  footer: { marginTop: spacing.xxl, alignItems: "center" },
  footerText: { ...typography.body, color: colors.textMuted },
  footerAccent: { color: colors.primary, fontWeight: "700" },
});
