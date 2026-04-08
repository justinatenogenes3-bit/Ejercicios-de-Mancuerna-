// components/Notification.tsx
// Sistema de notificaciones en pantalla (toast-style)

import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { C } from "../context/AppContext";

export type NotifType = "success" | "error" | "achievement" | "info";

export interface NotifItem {
  id: string;
  type: NotifType;
  title: string;
  message: string;
}

const CONFIG: Record<
  NotifType,
  { border: string; color: string; icon: string; bg: string; label: string }
> = {
  achievement: {
    border: C.acc,
    color: C.acc,
    icon: "trophy",
    bg: "#e8ff4712",
    label: "LOGRO",
  },
  error: {
    border: "#e53e3e",
    color: "#e53e3e",
    icon: "alert-circle",
    bg: "#e53e3e12",
    label: "ERROR",
  },
  success: {
    border: "#22c55e",
    color: "#22c55e",
    icon: "checkmark-circle",
    bg: "#22c55e12",
    label: "ÉXITO",
  },
  info: {
    border: C.acc3,
    color: C.acc3,
    icon: "information-circle",
    bg: "#7c6aff12",
    label: "INFO",
  },
};

interface Props {
  notif: NotifItem;
  onDismiss: (id: string) => void;
}

export const NotificationToast = ({ notif, onDismiss }: Props) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-16)).current;
  const scale = useRef(new Animated.Value(0.95)).current;

  const cfg = CONFIG[notif.type];

  useEffect(() => {
    Animated.parallel([
      Animated.spring(opacity, {
        toValue: 1,
        useNativeDriver: true,
        tension: 80,
        friction: 10,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 80,
        friction: 10,
      }),
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 80,
        friction: 10,
      }),
    ]).start();

    const timer = setTimeout(() => dismiss(), 4000);
    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: -12,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 0.95,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onDismiss(notif.id));
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          borderColor: cfg.border,
          backgroundColor: cfg.bg,
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: cfg.border + "22" }]}>
        <Ionicons name={cfg.icon as any} size={20} color={cfg.color} />
      </View>

      <View style={styles.textWrap}>
        <Text style={[styles.label, { color: cfg.color }]}>{cfg.label}</Text>
        <Text style={styles.message} numberOfLines={2}>
          {notif.message}
        </Text>
      </View>

      <TouchableOpacity
        onPress={dismiss}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={styles.closeBtn}
      >
        <Ionicons name="close" size={16} color={C.muted} />
      </TouchableOpacity>
    </Animated.View>
  );
};

const { width } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    width: width - 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 14,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 10,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  textWrap: { flex: 1 },
  label: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 3,
  },
  message: {
    fontSize: 13,
    color: C.text,
    lineHeight: 18,
  },
  closeBtn: {
    padding: 4,
    flexShrink: 0,
  },
});
