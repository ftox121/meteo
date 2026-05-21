import React, { useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { FormInput } from "../components/FormInput";
import { api, getApiErrorMessage } from "../api/client";
import { RootStackParamList } from "../types";
import { colors, radius, spacing, typography } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "UploadReading">;

type UploadResponse = {
  readingId: string;
  recognizedValue: string | null;
  rawOcrText: string | null;
  photoPath: string;
};

export function UploadReadingScreen({ navigation, route }: Props) {
  const { meterId } = route.params;
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [readingId, setReadingId] = useState<string | null>(null);
  const [recognizedValue, setRecognizedValue] = useState("");
  const [rawOcrText, setRawOcrText] = useState("");
  const [loading, setLoading] = useState(false);

  async function pickPhoto(source: "camera" | "library") {
    const permission =
      source === "camera"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Нет доступа",
        source === "camera"
          ? "Разрешите доступ к камере, чтобы сделать фото"
          : "Разрешите доступ к галерее"
      );
      return;
    }

    const result =
      source === "camera"
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.6 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.6 });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
      setReadingId(null);
      setRecognizedValue("");
      setRawOcrText("");
    }
  }

  async function uploadPhoto() {
    if (!photoUri) return;

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("photo", {
        uri: photoUri,
        name: "meter-photo.jpg",
        type: "image/jpeg",
      } as any);

      const response = await api.post<UploadResponse>(
        `/meters/${meterId}/readings/photo`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setReadingId(response.data.readingId);
      setRecognizedValue(response.data.recognizedValue || "");
      setRawOcrText(response.data.rawOcrText || "");
    } catch (error) {
      Alert.alert("Не удалось загрузить", getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  async function confirmReading() {
    if (!readingId || !recognizedValue.trim()) {
      Alert.alert("Введите значение", "Показание не может быть пустым");
      return;
    }
    try {
      setLoading(true);
      await api.post(`/readings/${readingId}/confirm`, {
        finalValue: recognizedValue.trim(),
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
      {photoUri ? (
        <View style={styles.previewWrapper}>
          <Image source={{ uri: photoUri }} style={styles.preview} resizeMode="cover" />
          <Pressable
            onPress={() => pickPhoto("camera")}
            style={styles.previewOverlay}
          >
            <Text style={styles.previewOverlayText}>↻ Переснять</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderIcon}>📷</Text>
          <Text style={styles.placeholderTitle}>Сфотографируйте счётчик</Text>
          <Text style={styles.placeholderText}>
            Постарайтесь, чтобы цифры были чёткими и хорошо освещены
          </Text>
        </View>
      )}

      <View style={styles.actionRow}>
        <Button
          title="Камера"
          icon="📷"
          onPress={() => pickPhoto("camera")}
          variant="secondary"
          style={{ flex: 1 }}
        />
        <Button
          title="Галерея"
          icon="🖼️"
          onPress={() => pickPhoto("library")}
          variant="secondary"
          style={{ flex: 1 }}
        />
      </View>

      {photoUri && !readingId ? (
        <Button
          title="Распознать показания"
          icon="✨"
          onPress={uploadPhoto}
          loading={loading}
          size="lg"
          style={{ marginTop: spacing.lg }}
        />
      ) : null}

      {readingId ? (
        <View style={styles.resultBlock}>
          <View style={styles.resultBadge}>
            <Text style={styles.resultBadgeText}>✨ Распознано</Text>
          </View>

          <FormInput
            label="Показание"
            value={recognizedValue}
            onChangeText={setRecognizedValue}
            keyboardType="decimal-pad"
            placeholder="0000.00"
            hint="Проверьте и при необходимости отредактируйте"
          />

          {rawOcrText ? (
            <Card style={styles.ocrBox}>
              <Text style={styles.ocrLabel}>Вывод модели</Text>
              <Text style={styles.ocrText}>{rawOcrText}</Text>
            </Card>
          ) : null}

          <Button
            title="Подтвердить показание"
            icon="✓"
            onPress={confirmReading}
            loading={loading}
            size="lg"
            style={{ marginTop: spacing.lg }}
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: "dashed",
    paddingVertical: spacing.xxxl + 8,
    paddingHorizontal: spacing.xl,
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  placeholderIcon: { fontSize: 48, marginBottom: spacing.md },
  placeholderTitle: { ...typography.h3, color: colors.text, marginBottom: 6 },
  placeholderText: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: "center",
  },
  previewWrapper: {
    borderRadius: radius.lg,
    overflow: "hidden",
    marginBottom: spacing.lg,
    backgroundColor: colors.surfaceMuted,
    position: "relative",
  },
  preview: { width: "100%", height: 280 },
  previewOverlay: {
    position: "absolute",
    bottom: spacing.md,
    right: spacing.md,
    backgroundColor: "rgba(15, 23, 42, 0.7)",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.full,
  },
  previewOverlayText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  actionRow: { flexDirection: "row", gap: spacing.sm },
  resultBlock: { marginTop: spacing.xl },
  resultBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.successSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    marginBottom: spacing.md,
  },
  resultBadgeText: { color: colors.success, fontSize: 13, fontWeight: "700" },
  ocrBox: { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
  ocrLabel: {
    ...typography.label,
    color: colors.textMuted,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  ocrText: { ...typography.caption, color: colors.text, fontFamily: "Courier" },
});
