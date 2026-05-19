import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { FormInput } from "../components/FormInput";
import { Button } from "../components/Button";
import { api, getApiErrorMessage } from "../api/client";
import { MeterType, RootStackParamList } from "../types";
import { colors, meterTypeStyles, radius, spacing, typography } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "AddMeter">;

const types: MeterType[] = ["ELECTRICITY", "GAS", "WATER"];

export function AddMeterScreen({ navigation }: Props) {
  const [type, setType] = useState<MeterType>("ELECTRICITY");
  const [title, setTitle] = useState("");
  const [address, setAddress] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ address?: string; serialNumber?: string }>({});

  function validate() {
    const next: typeof errors = {};
    if (address.trim().length < 3) next.address = "Минимум 3 символа";
    if (serialNumber.trim().length < 3) next.serialNumber = "Минимум 3 символа";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit() {
    if (!validate()) return;

    try {
      setLoading(true);
      await api.post("/meters", {
        type,
        title: title.trim() || undefined,
        address: address.trim(),
        serialNumber: serialNumber.trim()
      });
      navigation.goBack();
    } catch (error) {
      Alert.alert("Не удалось сохранить", getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen scroll>
      <Text style={styles.sectionLabel}>Тип счётчика</Text>
      <View style={styles.typeGrid}>
        {types.map((value) => {
          const meta = meterTypeStyles[value];
          const active = type === value;
          return (
            <Pressable
              key={value}
              onPress={() => setType(value)}
              style={[
                styles.typeCard,
                active && { borderColor: meta.color, backgroundColor: meta.bg },
              ]}
            >
              <Text style={styles.typeIcon}>{meta.icon}</Text>
              <Text style={[styles.typeLabel, active && { color: meta.color }]}>
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.sectionLabel}>Информация</Text>
      <FormInput
        label="Название"
        value={title}
        onChangeText={setTitle}
        placeholder="Например: Квартира"
        hint="Необязательно"
      />
      <FormInput
        label="Адрес"
        value={address}
        onChangeText={(v) => {
          setAddress(v);
          if (errors.address) setErrors((e) => ({ ...e, address: undefined }));
        }}
        placeholder="ул. Ленина, 10"
        error={errors.address}
      />
      <FormInput
        label="Серийный номер"
        value={serialNumber}
        onChangeText={(v) => {
          setSerialNumber(v);
          if (errors.serialNumber) setErrors((e) => ({ ...e, serialNumber: undefined }));
        }}
        placeholder="123456789"
        error={errors.serialNumber}
      />

      <View style={{ marginTop: spacing.lg }}>
        <Button title="Сохранить счётчик" onPress={submit} loading={loading} size="lg" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionLabel: {
    ...typography.label,
    color: colors.textMuted,
    textTransform: "uppercase",
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  typeGrid: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  typeCard: {
    flex: 1,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    gap: 6,
  },
  typeIcon: { fontSize: 28 },
  typeLabel: { ...typography.bodyStrong, color: colors.textMuted, fontSize: 13 },
});
