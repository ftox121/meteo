import React from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { LoginScreen } from "./src/screens/LoginScreen";
import { RegisterScreen } from "./src/screens/RegisterScreen";
import { MetersScreen } from "./src/screens/MetersScreen";
import { AddMeterScreen } from "./src/screens/AddMeterScreen";
import { MeterReadingsScreen } from "./src/screens/MeterReadingsScreen";
import { UploadReadingScreen } from "./src/screens/UploadReadingScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { RootStackParamList } from "./src/types";
import { colors } from "./src/theme";

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.background,
    primary: colors.primary,
    text: colors.text,
    border: "transparent",
  },
};

const screenOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerShadowVisible: false,
  headerTintColor: colors.text,
  headerTitleStyle: { fontSize: 17, fontWeight: "700" as const },
  headerBackTitle: " ",
  contentStyle: { backgroundColor: colors.background },
};

function AppNavigator() {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={screenOptions}>
        {!token ? (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ title: "" }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Meters"
              component={MetersScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddMeter"
              component={AddMeterScreen}
              options={{ title: "Новый счётчик" }}
            />
            <Stack.Screen
              name="MeterReadings"
              component={MeterReadingsScreen}
              options={{ title: "" }}
            />
            <Stack.Screen
              name="UploadReading"
              component={UploadReadingScreen}
              options={{ title: "Фото показания" }}
            />
            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ title: "Профиль" }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
