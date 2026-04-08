import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useApp, C, MUSCLE_BADGE, calcLevel } from "../../context/AppContext";
import { Badge, Card, ProgressBar, SectionHeader } from "../../components/UI";
import { RootStackParamList } from "../../navigation/AppNavigator";

const { width } = Dimensions.get("window");

type Nav = NativeStackNavigationProp<RootStackParamList>;

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 19) return "Buenas tardes";
  return "Buenas noches";
}

const MOTIVATIONAL = [
  "El único mal entrenamiento es el que no hiciste.",
  "Consistencia > Intensidad.",
  "Sé la mejor versión de ti.",
  "El dolor de hoy, la fuerza de mañana.",
  "No pares cuando estés cansado, para cuando hayas terminado.",
];

function getTip(): string {
  const day = new Date().getDay();
  return MOTIVATIONAL[day % MOTIVATIONAL.length];
}

// Muscle group icons (all white / text color)
const MUSCLE_ICON: Record<string, any> = {
  Pecho: "body-outline",
  Espalda: "body-outline",
  Piernas: "walk-outline",
  Hombros: "person-outline",
  Bíceps: "fitness-outline",
  Tríceps: "fitness-outline",
  Core: "ellipse-outline",
};

const ROUTINE_ICONS: any[] = [
  "barbell-outline",
  "fitness-outline",
  "body-outline",
];
const ROUTINE_COLORS = [C.acc, C.acc3, C.acc2];
const ROUTINE_BG = ["#e8ff4718", "#7c6aff18", "#ff4d6d18"];

const oneWeekAgo = new Date(Date.now() - 7 * 86400000);

export default function HomeScreen() {
  const nav = useNavigation<Nav>();
  const {
    currentUser,
    routines,
    exercises,
    totalSessions,
    totalKcal,
    streakDays,
    weekMinutes,
    totalXp,
    sessions,
  } = useApp();

  const todayRoutine = routines[0];
  const done = todayRoutine.exercises.filter((e) => e.done).length;
  const total = todayRoutine.exercises.length;
  const donePct = total > 0 ? (done / total) * 100 : 0;

  const levelInfo = calcLevel(totalXp);

  const nextExIdx = todayRoutine.exercises.findIndex((e) => !e.done);
  const nextEx =
    nextExIdx >= 0
      ? exercises.find(
          (e) => e.id === todayRoutine.exercises[nextExIdx].exerciseId,
        )
      : null;

  const weekSessions = sessions.filter((s) => {
    try {
      return new Date(s.completedAt) > oneWeekAgo;
    } catch {
      return false;
    }
  }).length;

  const weekKcal = sessions
    .filter((s) => {
      try {
        return new Date(s.completedAt) > oneWeekAgo;
      } catch {
        return false;
      }
    })
    .reduce((a, s) => a + (s.kcal ?? 0), 0);

  const allDoneToday = done === total && total > 0;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── HEADER ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()},</Text>
            <Text style={styles.name}>
              {(currentUser?.name ?? "Atleta").split(" ")[0].toUpperCase()}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.avatarBtn}
            onPress={() => nav.navigate("Profile")}
          >
            {currentUser?.avatarUri ? (
              <Image
                source={{ uri: currentUser.avatarUri }}
                style={styles.avatarImg}
              />
            ) : (
              <Text style={styles.avatarInitial}>
                {(currentUser?.name ?? "U")[0].toUpperCase()}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* ── NIVEL ── */}
        <TouchableOpacity
          style={styles.levelBar}
          onPress={() => nav.navigate("Progress" as any)}
          activeOpacity={0.85}
        >
          <View style={styles.levelLeft}>
            <View style={styles.levelBadge}>
              <Text style={styles.levelNum}>{levelInfo.level}</Text>
            </View>
            <View>
              <Text style={styles.levelLabel}>{levelInfo.label}</Text>
              <View style={styles.levelXpRow}>
                <View style={styles.levelXpBg}>
                  <View
                    style={[
                      styles.levelXpFill,
                      {
                        width: `${Math.min((levelInfo.currentXp / levelInfo.nextXp) * 100, 100)}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.levelXpText}>
                  {levelInfo.currentXp}/{levelInfo.nextXp} XP
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.streakPill}>
            <Ionicons name="flame" size={14} color={C.acc} />
            <Text style={styles.streakPillText}>{streakDays}d</Text>
          </View>
        </TouchableOpacity>

        {/* ── FRASE MOTIVACIONAL ── */}
        <View style={styles.quoteCard}>
          <Ionicons
            name="bulb-outline"
            size={16}
            color={C.acc3}
            style={{ marginRight: 10 }}
          />
          <Text style={styles.quoteText}>"{getTip()}"</Text>
        </View>

        {/* ── ENTRENAMIENTO HOY ── */}
        <SectionHeader
          title="Tu entrenamiento de hoy"
          actionLabel="Ver detalle"
          onAction={() =>
            nav.navigate("RoutineDetail", { routineId: todayRoutine.id })
          }
        />

        {allDoneToday ? (
          <View style={styles.completedBanner}>
            <Ionicons name="checkmark-circle" size={28} color={C.acc} />
            <View style={{ flex: 1 }}>
              <Text style={styles.completedTitle}>¡Rutina completada!</Text>
              <Text style={styles.completedSub}>
                Excelente trabajo hoy. Descansa bien.
              </Text>
            </View>
          </View>
        ) : (
          <Card
            onPress={() =>
              nav.navigate("RoutineDetail", { routineId: todayRoutine.id })
            }
            style={styles.routineCard}
          >
            <View style={styles.routineHeader}>
              <View style={styles.routineIconWrap}>
                <Ionicons name="barbell-outline" size={22} color={C.acc} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.routineName}>{todayRoutine.name}</Text>
                <Text style={styles.routineMeta}>
                  {total} ejercicios · {todayRoutine.durationMin} min
                </Text>
              </View>
              <Badge label="HOY" type="lime" />
            </View>
            <ProgressBar pct={donePct} style={{ marginTop: 14 }} />
            <Text style={styles.routineProgress}>
              {done} de {total} ejercicios completados
            </Text>
          </Card>
        )}

        {/* ── PRÓXIMO EJERCICIO ── */}
        {nextEx && !allDoneToday && (
          <>
            <SectionHeader
              title="Siguiente ejercicio"
              actionLabel=""
              onAction={() => {}}
            />
            <TouchableOpacity
              style={styles.nextExCard}
              onPress={() =>
                nav.navigate("Timer", {
                  routineId: todayRoutine.id,
                  exerciseIndex: nextExIdx,
                })
              }
              activeOpacity={0.85}
            >
              <View style={styles.nextExLeft}>
                <View style={styles.nextExIcon}>
                  <Ionicons name="play" size={18} color={C.bg} />
                </View>
                <View>
                  <Text style={styles.nextExName}>{nextEx.name}</Text>
                  <Text style={styles.nextExMeta}>
                    {todayRoutine.exercises[nextExIdx].sets} series ·{" "}
                    {todayRoutine.exercises[nextExIdx].reps} reps
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={C.acc} />
            </TouchableOpacity>
          </>
        )}

        {/* ── RESUMEN SEMANAL — live data ── */}
        <SectionHeader
          title="Semana actual"
          actionLabel="Ver progreso"
          onAction={() => nav.navigate("Progress" as any)}
        />
        <View style={styles.weekGrid}>
          <View style={styles.weekStat}>
            <Ionicons name="barbell-outline" size={20} color={C.acc} />
            <Text style={styles.weekStatNum}>{weekSessions}</Text>
            <Text style={styles.weekStatLabel}>sesiones</Text>
          </View>
          <View style={styles.weekDivider} />
          <View style={styles.weekStat}>
            <Ionicons name="time-outline" size={20} color={C.acc3} />
            <Text style={[styles.weekStatNum, { color: C.acc3 }]}>
              {weekMinutes}
            </Text>
            <Text style={styles.weekStatLabel}>minutos</Text>
          </View>
          <View style={styles.weekDivider} />
          <View style={styles.weekStat}>
            <Ionicons name="flame-outline" size={20} color={C.acc2} />
            <Text style={[styles.weekStatNum, { color: C.acc2 }]}>
              {weekKcal}
            </Text>
            <Text style={styles.weekStatLabel}>kcal</Text>
          </View>
        </View>

        {/* ── EJERCICIOS RÁPIDOS ── */}
        <SectionHeader
          title="Explorar ejercicios"
          actionLabel="Ver todos"
          onAction={() => nav.navigate("Explore" as any)}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {exercises.slice(0, 5).map((ex) => (
            <Card
              key={ex.id}
              onPress={() =>
                nav.navigate("ExerciseDetail", { exerciseId: ex.id })
              }
              style={styles.exCard}
            >
              <View style={styles.exIconWrap}>
                <Ionicons
                  name={MUSCLE_ICON[ex.muscleGroup] ?? "fitness-outline"}
                  size={24}
                  color={C.acc}
                />
              </View>
              <Text style={styles.exName} numberOfLines={2}>
                {ex.name}
              </Text>
              <Badge
                label={ex.muscleGroup}
                type={MUSCLE_BADGE[ex.muscleGroup]}
              />
            </Card>
          ))}
        </ScrollView>

        {/* ── MIS RUTINAS ── */}
        <SectionHeader
          title="Mis rutinas"
          actionLabel="Ver todas"
          onAction={() => nav.navigate("Routines" as any)}
        />
        <View style={styles.routinesList}>
          {routines.slice(0, 3).map((r, i) => {
            const tot = r.exercises.length;
            return (
              <TouchableOpacity
                key={r.id}
                style={styles.routineRow}
                onPress={() =>
                  nav.navigate("RoutineDetail", { routineId: r.id })
                }
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.routineRowIcon,
                    { backgroundColor: ROUTINE_BG[i % 3] },
                  ]}
                >
                  <Ionicons
                    name={ROUTINE_ICONS[i % 3]}
                    size={18}
                    color={ROUTINE_COLORS[i % 3]}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.routineRowName} numberOfLines={1}>
                    {r.name}
                  </Text>
                  <Text style={styles.routineRowMeta}>
                    {tot} ejercicios · ~{r.durationMin} min
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={C.muted} />
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  greeting: { fontSize: 13, color: C.muted, fontWeight: "500" },
  name: { fontSize: 28, fontWeight: "900", color: C.text, letterSpacing: 1 },
  avatarBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.acc3,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImg: { width: 44, height: 44, borderRadius: 22 },
  avatarInitial: { fontSize: 18, fontWeight: "900", color: C.text },

  levelBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.s2,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    marginBottom: 12,
  },
  levelLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  levelBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: C.acc,
    alignItems: "center",
    justifyContent: "center",
  },
  levelNum: { fontSize: 16, fontWeight: "900", color: C.bg },
  levelLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: C.text,
    marginBottom: 4,
  },
  levelXpRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  levelXpBg: {
    width: 80,
    height: 4,
    backgroundColor: C.s3,
    borderRadius: 2,
    overflow: "hidden",
  },
  levelXpFill: { height: 4, backgroundColor: C.acc, borderRadius: 2 },
  levelXpText: { fontSize: 10, color: C.muted },
  streakPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#e8ff4718",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: "#e8ff4730",
  },
  streakPillText: { fontSize: 13, fontWeight: "800", color: C.acc },

  quoteCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#7c6aff0f",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#7c6aff25",
    padding: 12,
    marginBottom: 20,
  },
  quoteText: {
    flex: 1,
    fontSize: 12,
    color: "#b0a8e0",
    fontStyle: "italic",
    lineHeight: 18,
  },

  completedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#e8ff4712",
    borderWidth: 1,
    borderColor: "#e8ff4740",
    borderRadius: 16,
    padding: 16,
    marginBottom: 4,
  },
  completedTitle: { fontWeight: "700", fontSize: 14, color: C.acc },
  completedSub: { fontSize: 12, color: C.muted },

  routineCard: { padding: 18, marginBottom: 4 },
  routineHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  routineIconWrap: {
    width: 46,
    height: 46,
    backgroundColor: "#e8ff4718",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  routineName: {
    fontWeight: "700",
    fontSize: 15,
    color: C.text,
    marginBottom: 2,
  },
  routineMeta: { fontSize: 12, color: C.muted },
  routineProgress: { fontSize: 12, color: C.muted, marginTop: 6 },

  nextExCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#e8ff4710",
    borderWidth: 1.5,
    borderColor: "#e8ff4740",
    borderRadius: 16,
    padding: 16,
    marginBottom: 4,
  },
  nextExLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  nextExIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.acc,
    alignItems: "center",
    justifyContent: "center",
  },
  nextExName: {
    fontWeight: "700",
    fontSize: 14,
    color: C.text,
    marginBottom: 2,
  },
  nextExMeta: { fontSize: 12, color: C.muted },

  weekGrid: {
    flexDirection: "row",
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    padding: 18,
    marginBottom: 4,
    alignItems: "center",
  },
  weekStat: { flex: 1, alignItems: "center", gap: 4 },
  weekStatNum: { fontSize: 22, fontWeight: "900", color: C.acc },
  weekStatLabel: { fontSize: 11, color: C.muted },
  weekDivider: { width: 1, height: 40, backgroundColor: C.border },

  horizontalList: { gap: 12, paddingRight: 16 },
  exCard: { width: 140, padding: 14 },
  exIconWrap: {
    width: 44,
    height: 44,
    backgroundColor: "#e8ff4718",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  exName: {
    fontWeight: "600",
    fontSize: 13,
    color: C.text,
    marginBottom: 6,
    lineHeight: 18,
  },

  routinesList: { gap: 8, marginBottom: 4 },
  routineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    padding: 14,
  },
  routineRowIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  routineRowName: {
    fontWeight: "600",
    fontSize: 14,
    color: C.text,
    marginBottom: 2,
  },
  routineRowMeta: { fontSize: 11, color: C.muted },
});
