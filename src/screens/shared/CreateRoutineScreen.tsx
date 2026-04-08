// screens/shared/CreateRoutineScreen.tsx

import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { C, MuscleGroup } from "../../context/AppContext";
import { PrimaryButton } from "../../components/UI";
import { RootStackParamList } from "../../navigation/AppNavigator";

type Nav = NativeStackNavigationProp<RootStackParamList, "CreateRoutine">;

const MUSCLE_OPTIONS: { key: MuscleGroup; emoji: string }[] = [
  { key: "Pecho", emoji: "🏋️" },
  { key: "Espalda", emoji: "🔩" },
  { key: "Piernas", emoji: "🦵" },
  { key: "Hombros", emoji: "🔼" },
  { key: "Bíceps", emoji: "💪" },
  { key: "Tríceps", emoji: "💎" },
];

const DAYS_OPTIONS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

const DURATION_OPTIONS: { label: string; months: number }[] = [
  { label: "1 mes", months: 1 },
  { label: "5 meses", months: 5 },
  { label: "1 año", months: 12 },
];

export default function CreateRoutineScreen() {
  const nav = useNavigation<Nav>();

  const [name, setName] = useState("");
  const [selectedMuscles, setSelectedMuscles] = useState<MuscleGroup[]>([]);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [duration, setDuration] = useState<number>(1);
  const [progressiveWeight, setProgressiveWeight] = useState(false);

  const toggleMuscle = (m: MuscleGroup) => {
    setSelectedMuscles((prev) =>
      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m],
    );
  };

  const toggleDay = (d: string) => {
    setSelectedDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d],
    );
  };

  const restDays = DAYS_OPTIONS.filter((d) => !selectedDays.includes(d));
  const allDaysSelected = selectedDays.length === 7;
  const recommendedDays = selectedDays.length === 5 && restDays.length === 2;

  const handleContinue = () => {
    if (!name.trim()) {
      Alert.alert("Falta nombre", "Ponle un nombre a tu rutina.");
      return;
    }
    if (selectedMuscles.length === 0) {
      Alert.alert(
        "Falta grupo muscular",
        "Selecciona al menos una parte a trabajar.",
      );
      return;
    }
    if (selectedDays.length === 0) {
      Alert.alert(
        "Faltan días",
        "Selecciona al menos un día de entrenamiento.",
      );
      return;
    }

    const routineData = {
      name: name.trim(),
      muscleGroups: selectedMuscles,
      trainingDays: selectedDays,
      restDays,
      durationMonths: duration,
      progressiveWeight,
    };

    nav.navigate("PreviewRoutine", { routineData });
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.topRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => nav.goBack()}>
            <Ionicons name="arrow-back" size={20} color={C.text} />
          </TouchableOpacity>
        </View>

        <Text style={styles.eyebrow}>NUEVA RUTINA</Text>
        <Text style={styles.title}>
          CREA TU{"\n"}
          <Text style={styles.titleAcc}>RUTINA</Text>
        </Text>

        {/* Nombre */}
        <Text style={styles.sectionLabel}>Nombre de la rutina</Text>
        <View style={styles.inputRow}>
          <Ionicons
            name="pencil-outline"
            size={16}
            color={C.acc}
            style={styles.inputIcon}
          />
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Ej. Mi rutina de fuerza"
            placeholderTextColor={C.muted}
          />
        </View>

        {/* Músculos */}
        <Text style={styles.sectionLabel}>Selecciona qué deseas trabajar</Text>
        <View style={styles.muscleGrid}>
          {MUSCLE_OPTIONS.map(({ key, emoji }) => {
            const active = selectedMuscles.includes(key);
            return (
              <TouchableOpacity
                key={key}
                style={[styles.muscleChip, active && styles.muscleChipActive]}
                onPress={() => toggleMuscle(key)}
                activeOpacity={0.8}
              >
                <Text style={styles.muscleEmoji}>{emoji}</Text>
                <Text
                  style={[
                    styles.muscleLabel,
                    active && styles.muscleLabelActive,
                  ]}
                >
                  {key}
                </Text>
                {active && (
                  <View style={styles.checkDot}>
                    <Ionicons name="checkmark" size={8} color={C.bg} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Días */}
        <View style={styles.daySectionHeader}>
          <Text style={styles.sectionLabel}>Días de entrenamiento</Text>
          {selectedDays.length > 0 && !recommendedDays && !allDaysSelected && (
            <Text style={styles.recommendHint}>
              Recomendable: 4 a 5 días con 2-3 de descanso
            </Text>
          )}
          {allDaysSelected && (
            <Text style={styles.warningHint}>
              ⚠️ Nota: Se ajustará tu rutina para evitar sobreentrenamiento
            </Text>
          )}
        </View>

        <View style={styles.daysRow}>
          {DAYS_OPTIONS.map((d) => {
            const active = selectedDays.includes(d);
            return (
              <TouchableOpacity
                key={d}
                style={[styles.dayChip, active && styles.dayChipActive]}
                onPress={() => toggleDay(d)}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.dayLabel, active && styles.dayLabelActive]}
                >
                  {d}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Días de descanso automáticos */}
        {restDays.length > 0 && selectedDays.length > 0 && (
          <Text style={styles.restDaysLabel}>
            Descanso: {restDays.join(", ")}
          </Text>
        )}

        {/* Duración */}
        <Text style={styles.sectionLabel}>Tiempo</Text>
        <View style={styles.durationRow}>
          {DURATION_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.months}
              style={[
                styles.durationChip,
                duration === opt.months && styles.durationChipActive,
              ]}
              onPress={() => setDuration(opt.months)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.durationLabel,
                  duration === opt.months && styles.durationLabelActive,
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Progresión de peso */}
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.switchLabel}>
              Aumentar peso progresivamente
            </Text>
            <Text style={styles.switchSub}>
              Incrementa el peso semana a semana
            </Text>
          </View>
          <Switch
            value={progressiveWeight}
            onValueChange={setProgressiveWeight}
            trackColor={{ false: C.s3, true: C.acc + "60" }}
            thumbColor={progressiveWeight ? C.acc : C.muted}
          />
        </View>

        <View style={{ height: 16 }} />
        <PrimaryButton label="Vista previa →" onPress={handleContinue} />
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 20, paddingBottom: 40 },

  topRow: { flexDirection: "row", marginBottom: 16 },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: C.s2,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },

  eyebrow: {
    fontSize: 12,
    color: C.muted,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 4,
  },
  title: {
    fontSize: 36,
    fontWeight: "900",
    color: C.text,
    lineHeight: 38,
    marginBottom: 24,
  },
  titleAcc: { color: C.acc },

  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: C.muted,
    marginBottom: 12,
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.s2,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 24,
  },
  inputIcon: { paddingHorizontal: 14 },
  input: { flex: 1, color: C.text, paddingVertical: 14, fontSize: 15 },

  muscleGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 24,
  },
  muscleChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: C.s2,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C.border,
    position: "relative",
  },
  muscleChipActive: { borderColor: C.green, backgroundColor: "#22c55e12" },
  muscleEmoji: { fontSize: 16 },
  muscleLabel: { fontSize: 13, fontWeight: "600", color: C.muted },
  muscleLabelActive: { color: "#22c55e" },
  checkDot: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#22c55e",
    alignItems: "center",
    justifyContent: "center",
  },

  daySectionHeader: { marginBottom: 8 },
  recommendHint: {
    fontSize: 11,
    color: C.muted,
    fontStyle: "italic",
    marginBottom: 8,
  },
  warningHint: {
    fontSize: 12,
    color: "#ef4444",
    marginBottom: 8,
    fontWeight: "600",
  },

  daysRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  dayChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: C.s2,
    borderWidth: 1.5,
    borderColor: C.border,
    alignItems: "center",
  },
  dayChipActive: { borderColor: "#22c55e", backgroundColor: "#22c55e12" },
  dayLabel: { fontSize: 11, fontWeight: "700", color: C.muted },
  dayLabelActive: { color: "#22c55e" },

  restDaysLabel: {
    fontSize: 12,
    color: C.muted,
    marginBottom: 24,
    fontStyle: "italic",
  },

  durationRow: { flexDirection: "row", gap: 10, marginBottom: 24 },
  durationChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: C.s2,
    borderWidth: 1.5,
    borderColor: C.border,
    alignItems: "center",
  },
  durationChipActive: { borderColor: "#22c55e", backgroundColor: "#22c55e12" },
  durationLabel: { fontSize: 13, fontWeight: "600", color: C.muted },
  durationLabelActive: { color: "#22c55e" },

  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.s2,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
    gap: 12,
    marginBottom: 8,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: C.text,
    marginBottom: 2,
  },
  switchSub: { fontSize: 12, color: C.muted },
});
