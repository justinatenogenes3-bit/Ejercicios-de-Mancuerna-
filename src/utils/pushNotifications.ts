// utils/pushNotifications.ts
// Manejo de notificaciones push con expo-notifications

import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

// Configurar cómo se muestran las notificaciones en primer plano
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// ── Solicitar permisos ──────────────────────────────────────────────────────
export async function requestPushPermissions(): Promise<boolean> {
  if (!Device.isDevice) {
    console.log("Push notifications only work on physical devices");
    return false;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    return false;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("repforce", {
      name: "RepForce",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#e8ff47",
    });
  }

  return true;
}

// ── Cancelar todas las notificaciones programadas ──────────────────────────
export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

// ── Programar recordatorio diario de entrenamiento ─────────────────────────
export async function scheduleWorkoutReminder() {
  await cancelAllNotifications();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Hora de entrenar",
      body: "No olvides tu sesión de hoy. ¡Tú puedes!",
      data: { type: "workout_reminder" },
    },
    trigger: {
      hour: 19,
      minute: 0,
      repeats: true,
    } as any,
  });

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Buenos días, campeón",
      body: "Hoy es un gran día para entrenar. ¡Empieza fuerte!",
      data: { type: "morning_motivation" },
    },
    trigger: {
      hour: 8,
      minute: 0,
      repeats: true,
    } as any,
  });
}

// ── Notificación de día de descanso ────────────────────────────────────────
export async function scheduleRestDayReminder(restDays: string[]) {
  const DAY_MAP: Record<string, number> = {
    Dom: 1,
    Lun: 2,
    Mar: 3,
    Mié: 4,
    Jue: 5,
    Vie: 6,
    Sáb: 7,
  };

  for (const day of restDays) {
    const weekday = DAY_MAP[day];
    if (!weekday) continue;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Hoy es tu día de descanso",
        body: "Hoy solo camina un poco y rélajate. Tu cuerpo lo necesita.",
        data: { type: "rest_day" },
      },
      trigger: {
        weekday,
        hour: 10,
        minute: 0,
        repeats: true,
      } as any,
    });
  }
}

// ── Notificación inmediata de logro ────────────────────────────────────────
export async function sendAchievementNotification(achievementName: string) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "¡Nuevo logro desbloqueado!",
      body: `Obtuviste: ${achievementName}. ¡Sigue así!`,
      data: { type: "achievement" },
    },
    trigger: null,
  });
}

// ── Desactivar todas las notificaciones ───────────────────────────────────
export async function disableAllNotifications() {
  await cancelAllNotifications();
}
