// context/NotificationContext.tsx
// Contexto global para mostrar notificaciones en cualquier pantalla

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
  useRef,
} from "react";
import { View, StyleSheet, Platform, StatusBar } from "react-native";
import {
  NotificationToast,
  NotifItem,
  NotifType,
} from "../components/Notification";

interface NotifCtx {
  showNotif: (type: NotifType, title: string, message: string) => void;
  showSuccess: (message: string, title?: string) => void;
  showError: (message: string, title?: string) => void;
  showAchievement: (message: string, title?: string) => void;
  showInfo: (message: string, title?: string) => void;
}

const NotificationContext = createContext<NotifCtx | undefined>(undefined);

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notifs, setNotifs] = useState<NotifItem[]>([]);
  const counter = useRef(0);

  const showNotif = useCallback(
    (type: NotifType, title: string, message: string) => {
      const id = `notif_${++counter.current}`;
      setNotifs((prev) => {
        // Máximo 3 notificaciones a la vez
        const next = [...prev, { id, type, title, message }];
        return next.slice(-3);
      });
    },
    [],
  );

  const dismiss = useCallback((id: string) => {
    setNotifs((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const showSuccess = (m: string, t = "Éxito") => showNotif("success", t, m);
  const showError = (m: string, t = "Error") => showNotif("error", t, m);
  const showAchievement = (m: string, t = "Logro") =>
    showNotif("achievement", t, m);
  const showInfo = (m: string, t = "Info") => showNotif("info", t, m);

  return (
    <NotificationContext.Provider
      value={{ showNotif, showSuccess, showError, showAchievement, showInfo }}
    >
      {children}

      {notifs.length > 0 && (
        <View style={styles.overlay} pointerEvents="box-none">
          {notifs.map((n) => (
            <NotificationToast key={n.id} notif={n} onDismiss={dismiss} />
          ))}
        </View>
      )}
    </NotificationContext.Provider>
  );
};

export const useNotification = (): NotifCtx => {
  const ctx = useContext(NotificationContext);
  if (!ctx)
    throw new Error("useNotification must be used within NotificationProvider");
  return ctx;
};

const STATUSBAR_HEIGHT =
  Platform.OS === "android" ? (StatusBar.currentHeight ?? 24) : 50;

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: STATUSBAR_HEIGHT + 8,
    left: 16,
    right: 16,
    zIndex: 9999,
    alignItems: "center",
  },
});
