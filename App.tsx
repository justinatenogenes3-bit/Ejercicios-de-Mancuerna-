import React, { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppProvider } from "./src/context/AppContext";
import { NotificationProvider } from "./src/context/NotificationContext";
import AppNavigator from "./src/navigation/AppNavigator";
import {
  requestPushPermissions,
  scheduleWorkoutReminder,
} from "./src/utils/pushNotifications";

export default function App() {
  useEffect(() => {
    requestPushPermissions().then((granted) => {
      if (granted) {
        scheduleWorkoutReminder();
      }
    });
  }, []);

  return (
    <SafeAreaProvider>
      <AppProvider>
        <NotificationProvider>
          <StatusBar style="light" backgroundColor="#0c0c0f" />
          <AppNavigator />
        </NotificationProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
