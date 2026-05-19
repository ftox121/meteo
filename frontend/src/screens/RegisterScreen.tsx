import React, { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { Screen } from "../components/Screen";
import { FormInput } from "../components/FormInput";
import { Button } from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../api/client";
import { colors, spacing, typography } from "../theme";

export function RegisterScreen() {
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (password.length < 8) {
      Alert.alert("Слишком короткий пароль", "Минимум 8 символов");
      return;
    }
    try {
      setLoading(true);
      await register(email.trim(), password, fullName.trim() || undefined);
    } catch (error) {
      Alert.alert("Не удалось создать аккаунт", getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text style={styles.title}>Создать аккаунт</Text>
        <Text style={styles.subtitle}>Минимум данных, чтобы начать</Text>
      </View>

      <View style={styles.form}>
        <FormInput label="Имя" value={fullName} onChangeText={setFullName} placeholder="Как вас зовут" />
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
          hint="Минимум 8 символов"
        />
        <Button title="Зарегистрироваться" onPress={submit} loading={loading} size="lg" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: spacing.xxl, marginTop: spacing.md },
  title: { ...typography.h1, color: colors.text, marginBottom: spacing.xs },
  subtitle: { ...typography.body, color: colors.textMuted },
  form: {},
});
