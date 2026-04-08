import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  Switch,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { useApp, C, calcLevel } from "../../context/AppContext";
import { useNotification } from "../../context/NotificationContext";

export default function ProfileScreen() {
  const nav = useNavigation();
  const { currentUser, updateUser, logout, totalSessions, totalKcal, sessions } = useApp();
  const { showSuccess, showError } = useNotification();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(currentUser?.name ?? "");
  const [weightKg, setWeightKg] = useState(currentUser?.weightKg?.toString() ?? "");
  const [heightCm, setHeightCm] = useState(currentUser?.heightCm?.toString() ?? "");
  const [age, setAge] = useState(currentUser?.age?.toString() ?? "");
  const [loading, setLoading] = useState(false);
  const [avatarUri, setAvatarUri] = useState(currentUser?.avatarUri ?? "");
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    currentUser?.notificationsEnabled ?? true
  );

  const levelInfo = calcLevel(currentUser?.xp ?? 0);

  const bmi =
    currentUser?.weightKg && currentUser?.heightCm
      ? (currentUser.weightKg / Math.pow(currentUser.heightCm / 100, 2)).toFixed(1)
      : null;

  const avgMin =
    totalSessions > 0
      ? Math.round(sessions.reduce((a, s) => a + (s.durationMin ?? 0), 0) / totalSessions)
      : 0;

  // ── Seleccionar foto de galería ─────────────────────────────────────────
  const handlePickAvatar = async () => {
    try {
      // Pedir permisos
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Permiso requerido",
          "Necesitamos acceso a tu galería para cambiar tu foto de perfil.",
          [{ text: "Entendido" }]
        );
        return;
      }

      // Abrir galería
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        setAvatarUri(uri);
        await updateUser({ avatarUri: uri });
        showSuccess("Foto de perfil actualizada.");
      }
    } catch (err) {
      console.log("ImagePicker error:", err);
      showError("No se pudo cambiar la foto. Intenta de nuevo.");
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      showError("El nombre no puede estar vacío.");
      return;
    }
    try {
      setLoading(true);
      await updateUser({
        name: name.trim(),
        weightKg: weightKg ? parseFloat(weightKg) : undefined,
        heightCm: heightCm ? parseFloat(heightCm) : undefined,
        age: age ? parseInt(age) : undefined,
        notificationsEnabled,
      });
      showSuccess("Perfil actualizado correctamente.");
      setEditing(false);
    } catch {
      showError("No se pudo guardar. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Cerrar sesión",
      "¿Estás seguro de que quieres cerrar sesión?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Salir", style: "destructive", onPress: () => logout() },
      ]
    );
  };

  const initial = (currentUser?.name ?? "U")[0].toUpperCase();

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── HEADER ── */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => nav.goBack()}>
            <Ionicons name="arrow-back" size={20} color={C.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>MI PERFIL</Text>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => {
              if (editing) handleSave();
              else setEditing(true);
            }}
          >
            <Ionicons
              name={editing ? "checkmark" : "create-outline"}
              size={20}
              color={editing ? C.acc : C.text}
            />
          </TouchableOpacity>
        </View>

        {/* ── AVATAR ── */}
        <View style={styles.avatarSection}>
          <TouchableOpacity
            style={styles.avatarWrap}
            onPress={handlePickAvatar}
            activeOpacity={0.8}
          >
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatarImg} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitial}>{initial}</Text>
              </View>
            )}
            <View style={styles.cameraOverlay}>
              <Ionicons name="camera" size={14} color={C.bg} />
            </View>
          </TouchableOpacity>
          <Text style={styles.avatarHint}>Toca para cambiar foto</Text>
        </View>

        {/* ── NIVEL ── */}
        <View style={styles.levelCard}>
          <View style={styles.levelBadge}>
            <Text style={styles.levelNum}>{levelInfo.level}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.levelLabel}>{levelInfo.label}</Text>
            <View style={styles.xpBarBg}>
              <View
                style={[
                  styles.xpBarFill,
                  { width: `${Math.min((levelInfo.currentXp / levelInfo.nextXp) * 100, 100)}%` },
                ]}
              />
            </View>
            <Text style={styles.xpText}>
              {levelInfo.currentXp} / {levelInfo.nextXp} XP
            </Text>
          </View>
        </View>

        {/* ── INFO CARD (vista) ── */}
        {!editing && (
          <View style={styles.infoCard}>
            <Text style={styles.userName}>{currentUser?.name ?? "—"}</Text>
            <Text style={styles.userEmail}>{currentUser?.email ?? "—"}</Text>
            <View style={styles.freePill}>
              <Text style={styles.freePillText}>FREE</Text>
            </View>
          </View>
        )}

        {/* ── EDIT FIELDS ── */}
        {editing && (
          <View style={styles.editCard}>
            <Text style={styles.fieldLabel}>NOMBRE</Text>
            <View style={styles.inputUnderline}>
              <TextInput
                style={styles.inputText}
                value={name}
                onChangeText={setName}
                placeholder="Tu nombre"
                placeholderTextColor={C.muted}
              />
            </View>

            <Text style={[styles.fieldLabel, { marginTop: 16 }]}>EMAIL</Text>
            <View style={[styles.inputUnderline, { opacity: 0.5 }]}>
              <Text style={[styles.inputText, { paddingVertical: 10 }]}>
                {currentUser?.email ?? "—"}
              </Text>
            </View>

            <View style={styles.freePill}>
              <Text style={styles.freePillText}>FREE</Text>
            </View>
          </View>
        )}

        {/* ── STATS: peso / altura / IMC ── */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            {editing ? (
              <>
                <Text style={styles.statBoxLabel}>Peso (kg)</Text>
                <TextInput
                  style={styles.statBoxInputNum}
                  value={weightKg}
                  onChangeText={setWeightKg}
                  keyboardType="numeric"
                  placeholder="70"
                  placeholderTextColor={C.muted}
                />
              </>
            ) : (
              <>
                <Text style={[styles.statBoxNum, { color: C.acc }]}>
                  {currentUser?.weightKg ?? "—"}
                </Text>
                <Text style={styles.statBoxLabel}>kg</Text>
              </>
            )}
          </View>

          <View style={styles.statBox}>
            {editing ? (
              <>
                <Text style={styles.statBoxLabel}>Altura (cm)</Text>
                <TextInput
                  style={styles.statBoxInputNum}
                  value={heightCm}
                  onChangeText={setHeightCm}
                  keyboardType="numeric"
                  placeholder="175"
                  placeholderTextColor={C.muted}
                />
              </>
            ) : (
              <>
                <Text style={[styles.statBoxNum, { color: C.acc }]}>
                  {currentUser?.heightCm ?? "—"}
                </Text>
                <Text style={styles.statBoxLabel}>cm</Text>
              </>
            )}
          </View>

          <View style={styles.statBox}>
            <Text style={[styles.statBoxNum, { color: "#ff4d6d" }]}>
              {bmi ?? "—"}
            </Text>
            <Text style={styles.statBoxLabel}>IMC</Text>
          </View>
        </View>

        {/* Edad en edición */}
        {editing && (
          <View style={styles.editCard}>
            <Text style={styles.fieldLabel}>EDAD</Text>
            <View style={styles.inputUnderline}>
              <TextInput
                style={styles.inputText}
                value={age}
                onChangeText={setAge}
                keyboardType="numeric"
                placeholder="25"
                placeholderTextColor={C.muted}
              />
            </View>
          </View>
        )}

        {/* Guardar en edición */}
        {editing && (
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={handleSave}
            activeOpacity={0.85}
          >
            <Text style={styles.saveBtnText}>
              {loading ? "Guardando..." : "Guardar cambios"}
            </Text>
          </TouchableOpacity>
        )}

        {/* ── STATS: sesiones / kcal / min ── */}
        <View style={styles.statsRow2}>
          <View style={styles.stat2Box}>
            <Text style={[styles.stat2Num, { color: C.acc }]}>{totalSessions}</Text>
            <Text style={styles.stat2Label}>Sesiones</Text>
          </View>
          <View style={styles.stat2Box}>
            <Text style={[styles.stat2Num, { color: C.acc }]}>
              {totalKcal.toLocaleString()}
            </Text>
            <Text style={styles.stat2Label}>kcal totales</Text>
          </View>
          <View style={styles.stat2Box}>
            <Text style={[styles.stat2Num, { color: C.acc }]}>{avgMin}</Text>
            <Text style={styles.stat2Label}>min/sesión</Text>
          </View>
        </View>

        {/* ── NOTIFICACIONES ── */}
        <View style={styles.menuCard}>
          <View style={styles.menuRow}>
            <View style={styles.menuLeft}>
              <Ionicons name="notifications-outline" size={20} color={C.text} />
              <View>
                <Text style={styles.menuTitle}>Notificaciones</Text>
                <Text style={styles.menuSub}>Recordatorios y logros</Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: C.s3, true: C.acc }}
              thumbColor={C.bg}
            />
          </View>
        </View>

        {/* ── OPCIONES ── */}
        <View style={styles.menuCard}>
          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => showInfo?.("Función disponible próximamente.")}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="lock-closed-outline" size={20} color={C.text} />
              <Text style={styles.menuTitle}>Cambiar contraseña</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={C.muted} />
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          <TouchableOpacity style={styles.menuRow}>
            <View style={styles.menuLeft}>
              <Ionicons name="help-circle-outline" size={20} color={C.text} />
              <Text style={styles.menuTitle}>Ayuda y soporte</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={C.muted} />
          </TouchableOpacity>
        </View>

        {/* ── LOGOUT ── */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color="#ff4d6d" />
          <Text style={styles.logoutText}>Cerrar sesión</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },
  content: { padding: 20 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  iconBtn: {
    width: 38, height: 38, borderRadius: 10,
    backgroundColor: C.s2, borderWidth: 1, borderColor: C.border,
    alignItems: "center", justifyContent: "center",
  },
  headerTitle: { fontSize: 16, fontWeight: "800", color: C.text, letterSpacing: 1.5 },

  avatarSection: { alignItems: "center", marginBottom: 16 },
  avatarWrap: { position: "relative", marginBottom: 6 },
  avatarImg: { width: 90, height: 90, borderRadius: 45, borderWidth: 3, borderColor: C.acc3 },
  avatarPlaceholder: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: C.acc3, alignItems: "center", justifyContent: "center",
  },
  avatarInitial: { fontSize: 36, fontWeight: "900", color: C.bg },
  cameraOverlay: {
    position: "absolute", bottom: 2, right: 2,
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: C.acc, alignItems: "center", justifyContent: "center",
    borderWidth: 2, borderColor: C.bg,
  },
  avatarHint: { fontSize: 12, color: C.muted },

  levelCard: {
    flexDirection: "row", alignItems: "center", gap: 14,
    backgroundColor: C.s2, borderRadius: 16, borderWidth: 1,
    borderColor: C.border, padding: 14, marginBottom: 12,
  },
  levelBadge: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: C.acc, alignItems: "center", justifyContent: "center",
  },
  levelNum: { fontSize: 20, fontWeight: "900", color: C.bg },
  levelLabel: { fontWeight: "700", fontSize: 14, color: C.text, marginBottom: 4 },
  xpBarBg: { height: 4, backgroundColor: C.s3, borderRadius: 2, overflow: "hidden", width: "100%", marginBottom: 4 },
  xpBarFill: { height: 4, backgroundColor: C.acc, borderRadius: 2 },
  xpText: { fontSize: 11, color: C.muted },

  infoCard: {
    backgroundColor: C.s1, borderRadius: 16, borderWidth: 1,
    borderColor: C.border, padding: 16, marginBottom: 12,
  },
  userName: { fontSize: 18, fontWeight: "700", color: C.text, marginBottom: 4 },
  userEmail: { fontSize: 13, color: C.muted, marginBottom: 10 },

  editCard: {
    backgroundColor: C.s1, borderRadius: 16, borderWidth: 1,
    borderColor: C.border, padding: 16, marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 10, fontWeight: "700", letterSpacing: 1.5,
    color: C.muted, marginBottom: 6,
  },
  inputUnderline: { borderBottomWidth: 1, borderBottomColor: C.border, marginBottom: 4 },
  inputText: { fontSize: 15, color: C.text, paddingVertical: 8 },

  freePill: {
    alignSelf: "flex-start",
    backgroundColor: C.acc + "22", borderRadius: 6,
    paddingHorizontal: 10, paddingVertical: 3, marginTop: 8,
  },
  freePillText: { fontSize: 11, fontWeight: "800", color: C.acc, letterSpacing: 1 },

  statsRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  statBox: {
    flex: 1, backgroundColor: C.s1, borderRadius: 14, borderWidth: 1,
    borderColor: C.border, padding: 14, alignItems: "center",
    justifyContent: "center", minHeight: 70,
  },
  statBoxNum: { fontSize: 22, fontWeight: "900", marginBottom: 2 },
  statBoxLabel: { fontSize: 11, color: C.muted, fontWeight: "500" },
  statBoxInputNum: {
    fontSize: 22, fontWeight: "900", color: C.acc,
    textAlign: "center", width: "100%",
  },

  saveBtn: {
    backgroundColor: C.acc, borderRadius: 14, height: 52,
    alignItems: "center", justifyContent: "center", marginBottom: 12,
  },
  saveBtnText: { color: C.bg, fontWeight: "800", fontSize: 15 },

  statsRow2: { flexDirection: "row", gap: 10, marginBottom: 12 },
  stat2Box: {
    flex: 1, backgroundColor: C.s1, borderRadius: 14, borderWidth: 1,
    borderColor: C.border, padding: 14, alignItems: "center",
  },
  stat2Num: { fontSize: 22, fontWeight: "900", marginBottom: 2 },
  stat2Label: { fontSize: 11, color: C.muted },

  menuCard: {
    backgroundColor: C.s1, borderRadius: 16, borderWidth: 1,
    borderColor: C.border, marginBottom: 10, overflow: "hidden",
  },
  menuRow: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between", padding: 16,
  },
  menuLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  menuTitle: { fontSize: 15, fontWeight: "600", color: C.text },
  menuSub: { fontSize: 11, color: C.muted, marginTop: 1 },
  menuDivider: { height: 1, backgroundColor: C.border, marginHorizontal: 16 },

  logoutBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, backgroundColor: "#ff4d6d12", borderRadius: 14,
    borderWidth: 1, borderColor: "#ff4d6d30", padding: 16, marginTop: 6,
  },
  logoutText: { color: "#ff4d6d", fontSize: 15, fontWeight: "600" },
});