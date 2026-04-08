// screens/shared/PreviewRoutineScreen.tsx

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  C,
  useApp,
  MuscleGroup,
  FALLBACK_EXERCISES,
} from "../../context/AppContext";
import { Badge, Card, PrimaryButton } from "../../components/UI";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { useNotification } from "../../context/NotificationContext";

type Nav = NativeStackNavigationProp<RootStackParamList, "PreviewRoutine">;
type Route = RouteProp<RootStackParamList, "PreviewRoutine">;

// Mapeo músculo → icono Ionicons
const MUSCLE_ICON: Record<string, string> = {
  Pecho: "body-outline",
  Espalda: "git-branch-outline",
  Piernas: "footsteps-outline",
  Hombros: "arrow-up-circle-outline",
  Bíceps: "barbell-outline",
  Tríceps: "remove-circle-outline",
  Core: "radio-button-on-outline",
};

const EXERCISE_BY_MUSCLE: Record<string, string[]> = {
  Pecho: ["e1"],
  Espalda: ["e5"],
  Piernas: ["e3"],
  Hombros: ["e4"],
  Bíceps: ["e2"],
  Tríceps: ["e6"],
};

function buildExercisesForMuscles(muscles: MuscleGroup[]) {
  const exerciseIds: string[] = [];
  muscles.forEach((m) => {
    (EXERCISE_BY_MUSCLE[m] ?? []).forEach((id) => {
      if (!exerciseIds.includes(id)) exerciseIds.push(id);
    });
  });
  return exerciseIds.map((id) => ({
    exerciseId: id,
    sets: 3,
    reps: 12,
    weightKg: 10,
    done: false,
    active: false,
  }));
}

function estimateDuration(exercises: any[]) {
  return exercises.length * 8;
}

export default function PreviewRoutineScreen() {
  const nav = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { addRoutine, exercises: globalExercises } = useApp();
  const { showSuccess } = useNotification();

  const { routineData } = route.params;
  const {
    name,
    muscleGroups,
    trainingDays,
    restDays,
    durationMonths,
    progressiveWeight,
  } = routineData;

  const [loading, setLoading] = useState(false);

  const exercises = buildExercisesForMuscles(muscleGroups);
  const durationMin = estimateDuration(exercises);
  const category = muscleGroups.length > 1 ? "Full Body" : muscleGroups[0];

  const allExercises =
    globalExercises.length > 0
      ? globalExercises
      : (FALLBACK_EXERCISES as any[]);

  const handleCreate = async () => {
    try {
      setLoading(true);
      await addRoutine({
        emoji: "💪",
        name,
        category,
        durationMin,
        exercises,
        createdAt: new Date().toISOString(),
        isCustom: true,
        trainingDays,
        restDays,
        durationMonths,
        progressiveWeight,
        muscleGroups,
      });
      showSuccess(`¡Rutina "${name}" creada exitosamente!`);
      nav.navigate("MainTabs" as any);
    } catch {
      showSuccess("Error al crear la rutina. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => nav.goBack()}>
            <Ionicons name="arrow-back" size={20} color={C.text} />
          </TouchableOpacity>
        </View>

        <Text style={styles.eyebrow}>VISTA PREVIA</Text>
        <Text style={styles.title}>
          TU{"\n"}
          <Text style={styles.titleAcc}>RUTINA</Text>
        </Text>

        {/* Resumen */}
        <Card style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <View style={styles.iconWrap}>
              <Ionicons name="barbell-outline" size={26} color={C.acc} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.routineName}>{name}</Text>
              <Text style={styles.routineMeta}>
                {exercises.length} ejercicios · ~{durationMin} min
              </Text>
            </View>
            <Badge label="NUEVA" type="lime" />
          </View>

          <View style={styles.divider} />

          {/* Músculos */}
          <Text style={styles.summaryLabel}>Grupos musculares</Text>
          <View style={styles.tagsRow}>
            {muscleGroups.map((m: string) => (
              <View key={m} style={styles.tag}>
                <Ionicons
                  name={(MUSCLE_ICON[m] ?? "fitness-outline") as any}
                  size={13}
                  color={C.acc}
                />
                <Text style={styles.tagText}>{m}</Text>
              </View>
            ))}
          </View>

          {/* Días entrenamiento */}
          <Text style={styles.summaryLabel}>Días de entrenamiento</Text>
          <View style={styles.tagsRow}>
            {trainingDays.map((d: string) => (
              <View key={d} style={[styles.tag, styles.tagTrain]}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={13}
                  color="#22c55e"
                />
                <Text style={[styles.tagText, { color: "#22c55e" }]}>{d}</Text>
              </View>
            ))}
          </View>

          {/* Días de descanso — carmesí */}
          <Text style={styles.summaryLabel}>Días de descanso</Text>
          <View style={styles.tagsRow}>
            {restDays.map((d: string) => (
              <View key={d} style={[styles.tag, styles.tagRest]}>
                <Ionicons name="moon-outline" size={13} color={C.acc2} />
                <Text style={[styles.tagText, { color: C.acc2 }]}>{d}</Text>
              </View>
            ))}
          </View>

          {/* Extras */}
          <View style={styles.divider} />
          <View style={styles.extraRow}>
            <View style={styles.extraItem}>
              <Ionicons name="calendar-outline" size={18} color={C.acc} />
              <Text style={styles.extraNum}>{durationMonths}m</Text>
              <Text style={styles.extraLabel}>Duración</Text>
            </View>
            <View style={styles.extraItem}>
              <Ionicons name="flame-outline" size={18} color={C.acc} />
              <Text style={styles.extraNum}>{trainingDays.length}d</Text>
              <Text style={styles.extraLabel}>Por semana</Text>
            </View>
            <View style={styles.extraItem}>
              <Ionicons
                name={
                  progressiveWeight ? "trending-up-outline" : "remove-outline"
                }
                size={18}
                color={progressiveWeight ? C.acc : C.muted}
              />
              <Text
                style={[
                  styles.extraNum,
                  { color: progressiveWeight ? C.acc : C.muted },
                ]}
              >
                {progressiveWeight ? "ON" : "OFF"}
              </Text>
              <Text style={styles.extraLabel}>Progresión</Text>
            </View>
          </View>
        </Card>

        {/* Lista de ejercicios */}
        <Text style={styles.exListLabel}>Ejercicios incluidos</Text>
        <View style={styles.exList}>
          {exercises.map((re, i) => {
            const ex = allExercises.find((e: any) => e.id === re.exerciseId);
            return (
              <View key={i} style={styles.exRow}>
                <View style={styles.exNum}>
                  <Text style={styles.exNumText}>{i + 1}</Text>
                </View>
                <Ionicons
                  name={
                    (MUSCLE_ICON[ex?.muscleGroup ?? ""] ??
                      "fitness-outline") as any
                  }
                  size={20}
                  color={C.muted}
                  style={{ width: 26 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.exName}>{ex?.name ?? re.exerciseId}</Text>
                  <Text style={styles.exDetail}>
                    {re.sets} series × {re.reps} reps
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <PrimaryButton
          label="Crear rutina"
          onPress={handleCreate}
          loading={loading}
        />
        <View style={{ height: 12 }} />
        <PrimaryButton
          label="Ajustar"
          variant="ghost"
          onPress={() => nav.goBack()}
        />
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 20 },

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
    marginBottom: 20,
  },
  titleAcc: { color: C.acc },

  summaryCard: { padding: 18, marginBottom: 20 },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  iconWrap: {
    width: 52,
    height: 52,
    backgroundColor: "#e8ff4718",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  routineName: {
    fontWeight: "700",
    fontSize: 16,
    color: C.text,
    marginBottom: 3,
  },
  routineMeta: { fontSize: 12, color: C.muted },

  divider: { height: 1, backgroundColor: C.border, marginVertical: 14 },

  summaryLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: C.muted,
    textTransform: "uppercase",
    marginBottom: 8,
  },

  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 100,
    backgroundColor: "#e8ff4710",
    borderWidth: 1,
    borderColor: "#e8ff4740",
  },
  tagTrain: { backgroundColor: "#22c55e10", borderColor: "#22c55e40" },
  tagRest: { backgroundColor: "#ff4d6d10", borderColor: "#ff4d6d40" },
  tagText: { fontSize: 12, fontWeight: "600", color: C.acc },

  extraRow: { flexDirection: "row", gap: 8 },
  extraItem: { flex: 1, alignItems: "center", gap: 4 },
  extraNum: { fontSize: 18, fontWeight: "900", color: C.acc },
  extraLabel: { fontSize: 11, color: C.muted },

  exListLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: C.muted,
    marginBottom: 12,
  },
  exList: { gap: 10, marginBottom: 24 },
  exRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 12,
  },
  exNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.acc,
    alignItems: "center",
    justifyContent: "center",
  },
  exNumText: { fontSize: 12, fontWeight: "800", color: C.bg },
  exName: { fontWeight: "600", fontSize: 13, color: C.text },
  exDetail: { fontSize: 11, color: C.muted, marginTop: 2 },
});
