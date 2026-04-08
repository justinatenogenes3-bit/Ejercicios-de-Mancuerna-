import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  useApp,
  C,
  buildCalendarData,
  calcLevel,
} from "../../context/AppContext";
import { ProgressBar } from "../../components/UI";

const { width } = Dimensions.get("window");
const DAY_SIZE = Math.floor((width - 32 - 48) / 7);

const WEEK_DAYS = ["L", "M", "M", "J", "V", "S", "D"];

const MONTH_NAMES = [
  "Enero","Febrero","Marzo","Abril","Mayo","Junio",
  "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre",
];

const MUSCLE_COLORS: Record<string, string> = {
  Pecho: "#ff4d6d",
  Espalda: C.acc3,
  Piernas: C.acc,
  Hombros: "#22c55e",
  Bíceps: "#60a5fa",
  Tríceps: "#f97316",
  Core: "#a78bfa",
};

const ACHIEVE_ICONS: Record<string, { name: any; color: string }> = {
  a1: { name: "trophy-outline", color: C.acc },
  a2: { name: "calendar-outline", color: C.acc3 },
  a3: { name: "star-outline", color: "#f97316" },
  a4: { name: "flame-outline", color: "#ff4d6d" },
};

// ── Calcula distribución muscular directo desde sessions + exercises ──────────
function useMuscleProgress(
  sessions: any[],
  exercises: any[]
): { name: string; pct: number; count: number }[] {
  return useMemo(() => {
    if (!sessions || sessions.length === 0) return [];

    const counts: Record<string, number> = {};
    let total = 0;

    sessions.forEach((session) => {
      // musclesWorked puede venir en la sesión directamente
      const muscles: string[] = session.musclesWorked ?? [];

      // Si no hay musclesWorked en la sesión, intentar derivarlos de los ejercicios
      if (muscles.length === 0 && session.exercises && exercises.length > 0) {
        session.exercises.forEach((se: any) => {
          const ex = exercises.find((e) => e.id === se.exerciseId);
          if (ex?.muscleGroup) {
            muscles.push(ex.muscleGroup);
          }
        });
      }

      muscles.forEach((m) => {
        counts[m] = (counts[m] ?? 0) + 1;
        total++;
      });
    });

    if (total === 0) return [];

    return Object.entries(counts)
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [sessions, exercises]);
}

export default function ProgressScreen() {
  const {
    sessions,
    exercises,
    totalSessions,
    totalKcal,
    streakDays,
    weekMinutes,
    achievements,
    totalXp,
    currentUser,
  } = useApp();

  // Distribución muscular calculada reactivamente
  const muscleData = useMuscleProgress(sessions, exercises);

  const calendar = buildCalendarData(sessions);
  const levelInfo = calcLevel(totalXp);
  const now = new Date();
  const monthName = MONTH_NAMES[now.getMonth()];

  const totalHours = Math.floor(
    sessions.reduce((a: number, s: any) => a + (s.durationMin ?? 0), 0) / 60
  );
  const totalSeries = sessions.reduce(
    (a: number, s: any) => a + (s.totalSeries ?? 0),
    0
  );
  const avgKcal =
    totalSessions > 0 ? Math.round(totalKcal / totalSessions) : 0;

  const oneWeekAgo = new Date(Date.now() - 7 * 86400000);
  const weekSessions = sessions.filter((s: any) => {
    try {
      return new Date(s.completedAt) > oneWeekAgo;
    } catch {
      return false;
    }
  });

  const recentSessions = sessions.slice(0, 5);

  // Smart alerts
  const alerts: { icon: any; color: string; text: string }[] = [];
  if (streakDays >= 2)
    alerts.push({
      icon: "flame",
      color: C.acc,
      text: `¡Llevas ${streakDays} días de racha! Sigue así.`,
    });
  if (weekSessions.length === 0)
    alerts.push({
      icon: "alert-circle",
      color: "#ff4d6d",
      text: "No has entrenado esta semana. ¡Hoy es el día!",
    });
  const lastLeg = sessions.find((s: any) =>
    (s.musclesWorked ?? []).includes("Piernas")
  );
  if (!lastLeg && totalSessions > 2)
    alerts.push({
      icon: "walk-outline",
      color: C.acc3,
      text: "No has entrenado piernas aún. ¡No las olvides!",
    });

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>PROGRESO</Text>
        <Text style={styles.subtitle}>Tu historial de entrenamiento</Text>

        {/* ── NIVEL + XP ── */}
        <View style={styles.levelCard}>
          <View style={styles.levelLeft}>
            <View style={styles.levelBadge}>
              <Text style={styles.levelNum}>{levelInfo.level}</Text>
            </View>
            <View>
              <Text style={styles.levelLabel}>{levelInfo.label}</Text>
              <Text style={styles.levelSub}>{totalXp} XP total</Text>
            </View>
          </View>
          <View style={styles.levelRight}>
            <Text style={styles.xpText}>
              {levelInfo.currentXp} / {levelInfo.nextXp} XP
            </Text>
          </View>
        </View>
        <View style={styles.xpBarWrap}>
          <View
            style={[
              styles.xpBar,
              {
                width: `${Math.min(
                  (levelInfo.currentXp / levelInfo.nextXp) * 100,
                  100
                )}%`,
              },
            ]}
          />
        </View>
        <Text style={styles.xpSub}>
          Faltan {levelInfo.nextXp - levelInfo.currentXp} XP para el siguiente
          nivel
        </Text>

        {/* ── RACHA ── */}
        <View style={styles.streakCard}>
          <View style={styles.streakLeft}>
            <Ionicons name="flame" size={32} color={C.acc} />
            <View>
              <Text style={styles.streakNum}>{streakDays}</Text>
              <Text style={styles.streakLabel}>días de racha</Text>
            </View>
          </View>
          <View style={styles.streakGoals}>
            {[3, 7, 14, 30].map((goal) => (
              <View
                key={goal}
                style={[
                  styles.goalDot,
                  streakDays >= goal && styles.goalDotDone,
                ]}
              >
                <Text
                  style={[
                    styles.goalDotText,
                    streakDays >= goal && { color: C.bg },
                  ]}
                >
                  {goal}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── STATS RÁPIDAS ── */}
        <View style={styles.statsGrid}>
          {[
            {
              icon: "barbell-outline",
              color: C.acc,
              num: String(totalSessions),
              label: "Sesiones",
            },
            {
              icon: "time-outline",
              color: C.acc3,
              num: `${totalHours}h`,
              label: "Horas totales",
            },
            {
              icon: "flash-outline",
              color: "#ff4d6d",
              num: String(totalSeries),
              label: "Series hechas",
            },
            {
              icon: "flame-outline",
              color: "#f97316",
              num: `${avgKcal}`,
              label: "kcal promedio",
            },
          ].map((s) => (
            <View key={s.label} style={styles.statBox}>
              <Ionicons name={s.icon as any} size={20} color={s.color} />
              <Text style={[styles.statNum, { color: s.color }]}>{s.num}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── SEMANA ACTUAL ── */}
        <View style={styles.sectionHeader}>
          <Ionicons name="calendar-outline" size={16} color={C.muted} />
          <Text style={styles.sectionTitle}>ESTA SEMANA</Text>
        </View>
        <View style={styles.weekCard}>
          <View style={styles.weekRow}>
            {["L", "M", "X", "J", "V", "S", "D"].map((d, i) => {
              const dayDate = new Date();
              dayDate.setDate(
                dayDate.getDate() - ((dayDate.getDay() || 7) - 1) + i
              );
              const dayStr = `${dayDate.getFullYear()}-${String(
                dayDate.getMonth() + 1
              ).padStart(2, "0")}-${String(dayDate.getDate()).padStart(2, "0")}`;
              const hasSess = sessions.some((s: any) => {
                try {
                  const sd = new Date(s.completedAt);
                  return (
                    `${sd.getFullYear()}-${String(sd.getMonth() + 1).padStart(2, "0")}-${String(sd.getDate()).padStart(2, "0")}` ===
                    dayStr
                  );
                } catch {
                  return false;
                }
              });
              const isToday = i === (new Date().getDay() || 7) - 1;
              return (
                <View key={`${d}-${i}`} style={styles.weekDayWrap}>
                  <View
                    style={[
                      styles.weekDot,
                      hasSess && styles.weekDotDone,
                      isToday && !hasSess && styles.weekDotToday,
                    ]}
                  >
                    {hasSess ? (
                      <Ionicons name="checkmark" size={12} color={C.bg} />
                    ) : (
                      <Text
                        style={[
                          styles.weekDotText,
                          isToday && { color: C.acc },
                        ]}
                      >
                        {d}
                      </Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
          <Text style={styles.weekSub}>
            {weekSessions.length} de 7 días · {weekMinutes} min entrenados
          </Text>
          <ProgressBar
            pct={(weekSessions.length / 7) * 100}
            style={{ marginTop: 8 }}
          />
        </View>

        {/* ── CALENDARIO MENSUAL ── */}
        <View style={styles.sectionHeader}>
          <Ionicons name="grid-outline" size={16} color={C.muted} />
          <Text style={styles.sectionTitle}>{monthName.toUpperCase()}</Text>
        </View>
        <View style={styles.calCard}>
          <View style={styles.calHeader}>
            {WEEK_DAYS.map((d, i) => (
              <Text key={`wd-${i}`} style={styles.calDayLabel}>
                {d}
              </Text>
            ))}
          </View>
          <View style={styles.calGrid}>
            {calendar.map((day: any, idx: number) => {
              if (!day) return <View key={`e-${idx}`} style={styles.calCell} />;
              return (
                <View
                  key={`d-${day.d}`}
                  style={[
                    styles.calCell,
                    day.done && styles.calDone,
                    day.rest && styles.calRest,
                    day.failed && styles.calFailed,
                    day.today && styles.calToday,
                  ]}
                >
                  <Text
                    style={[
                      styles.calNum,
                      day.done && { color: C.bg },
                      day.today && { color: C.acc, fontWeight: "800" },
                      day.failed && { color: "#ff4d6d" },
                    ]}
                  >
                    {day.today ? (
                      <Ionicons name="ellipse" size={6} color={C.acc} />
                    ) : day.done ? (
                      <Ionicons name="checkmark" size={11} color={C.bg} />
                    ) : day.rest ? (
                      <Ionicons name="moon" size={9} color={C.acc3} />
                    ) : day.failed ? (
                      <Ionicons name="close" size={10} color="#ff4d6d" />
                    ) : (
                      day.d
                    )}
                  </Text>
                  {day.today && (
                    <Text style={styles.calDayNum}>{day.d}</Text>
                  )}
                </View>
              );
            })}
          </View>

          <View style={styles.legend}>
            {[
              { color: C.acc, icon: "checkmark-circle", label: "Completado" },
              { color: C.acc3, icon: "moon", label: "Descanso" },
              { color: "#ff4d6d", icon: "close-circle", label: "Fallado" },
            ].map((l) => (
              <View key={l.label} style={styles.legendItem}>
                <Ionicons name={l.icon as any} size={12} color={l.color} />
                <Text style={styles.legendText}>{l.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── DISTRIBUCIÓN MUSCULAR ── */}
        <View style={styles.sectionHeader}>
          <Ionicons name="body-outline" size={16} color={C.muted} />
          <Text style={styles.sectionTitle}>DISTRIBUCIÓN MUSCULAR</Text>
        </View>
        <View style={styles.muscleCard}>
          {muscleData.length > 0 ? (
            muscleData.map((m) => (
              <View key={m.name} style={styles.muscleRow}>
                <View style={styles.muscleLeft}>
                  <View
                    style={[
                      styles.muscleDot,
                      {
                        backgroundColor:
                          MUSCLE_COLORS[m.name] ?? C.muted,
                      },
                    ]}
                  />
                  <Text style={styles.muscleName}>{m.name}</Text>
                </View>
                <View style={styles.muscleBarWrap}>
                  <View
                    style={[
                      styles.muscleBar,
                      {
                        width: `${m.pct}%`,
                        backgroundColor:
                          MUSCLE_COLORS[m.name] ?? C.muted,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.musclePct}>{m.pct}%</Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyMuscle}>
              <Ionicons name="body-outline" size={28} color={C.muted} />
              <Text style={styles.emptyMuscleText}>
                Completa tu primera rutina para ver la distribución muscular.
              </Text>
            </View>
          )}
        </View>

        {/* ── ALERTAS INTELIGENTES ── */}
        {alerts.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Ionicons name="bulb-outline" size={16} color={C.muted} />
              <Text style={styles.sectionTitle}>INSIGHTS</Text>
            </View>
            <View style={styles.alertsList}>
              {alerts.map((a, i) => (
                <View
                  key={i}
                  style={[
                    styles.alertCard,
                    { borderColor: a.color + "50" },
                  ]}
                >
                  <Ionicons name={a.icon as any} size={18} color={a.color} />
                  <Text style={styles.alertText}>{a.text}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* ── LOGROS ── */}
        <View style={styles.sectionHeader}>
          <Ionicons name="trophy-outline" size={16} color={C.muted} />
          <Text style={styles.sectionTitle}>LOGROS</Text>
        </View>
        <View style={styles.achieveGrid}>
          {achievements.map((a: any) => {
            const iconCfg = ACHIEVE_ICONS[a.id] ?? {
              name: "star-outline",
              color: C.acc,
            };
            return (
              <View
                key={a.id}
                style={[
                  styles.achieveCard,
                  a.unlocked && styles.achieveCardDone,
                ]}
              >
                <View
                  style={[
                    styles.achieveIconWrap,
                    { backgroundColor: iconCfg.color + "20" },
                  ]}
                >
                  <Ionicons
                    name={iconCfg.name}
                    size={22}
                    color={iconCfg.color}
                  />
                </View>
                <Text
                  style={[
                    styles.achieveName,
                    a.unlocked && { color: C.acc },
                  ]}
                >
                  {a.name}
                </Text>
                <Text style={styles.achieveDesc}>{a.description}</Text>
                {a.goal && (
                  <>
                    <View style={styles.achieveBarBg}>
                      <View
                        style={[
                          styles.achieveBar,
                          {
                            width: `${Math.min(
                              ((a.progress ?? 0) / a.goal) * 100,
                              100
                            )}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.achievePct}>
                      {a.progress ?? 0}/{a.goal}
                    </Text>
                  </>
                )}
                {a.unlocked && (
                  <View style={styles.achieveBadge}>
                    <Ionicons name="checkmark" size={10} color={C.bg} />
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* ── HISTORIAL RECIENTE ── */}
        {recentSessions.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Ionicons name="time-outline" size={16} color={C.muted} />
              <Text style={styles.sectionTitle}>HISTORIAL RECIENTE</Text>
            </View>
            <View style={styles.historyList}>
              {recentSessions.map((s: any) => {
                let dateStr = "—";
                try {
                  const d = new Date(s.completedAt);
                  dateStr = `${d.getDate()}/${d.getMonth() + 1}`;
                } catch {}
                return (
                  <View key={s.id} style={styles.historyRow}>
                    <View style={styles.historyIcon}>
                      <Ionicons
                        name="barbell-outline"
                        size={16}
                        color={C.acc}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.historyName} numberOfLines={1}>
                        {s.routineName}
                      </Text>
                      <Text style={styles.historyMeta}>
                        {s.durationMin} min · {s.kcal} kcal ·{" "}
                        {s.totalSeries} series
                      </Text>
                    </View>
                    <Text style={styles.historyDate}>{dateStr}</Text>
                  </View>
                );
              })}
            </View>
          </>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },

  title: {
    fontSize: 32,
    fontWeight: "900",
    color: C.text,
    letterSpacing: 1,
    marginBottom: 4,
  },
  subtitle: { fontSize: 13, color: C.muted, marginBottom: 20 },

  levelCard: {
    backgroundColor: C.s2,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  levelLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  levelBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: C.acc,
    alignItems: "center",
    justifyContent: "center",
  },
  levelNum: { fontSize: 20, fontWeight: "900", color: C.bg },
  levelLabel: { fontWeight: "800", fontSize: 15, color: C.text },
  levelSub: { fontSize: 11, color: C.muted },
  levelRight: { alignItems: "flex-end" },
  xpText: { fontSize: 12, color: C.acc, fontWeight: "700" },
  xpBarWrap: {
    height: 6,
    backgroundColor: C.s3,
    borderRadius: 3,
    marginBottom: 6,
    overflow: "hidden",
  },
  xpBar: { height: 6, backgroundColor: C.acc, borderRadius: 3 },
  xpSub: { fontSize: 11, color: C.muted, marginBottom: 16 },

  streakCard: {
    backgroundColor: "#e8ff4710",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e8ff4730",
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  streakLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  streakNum: { fontSize: 36, fontWeight: "900", color: C.acc },
  streakLabel: { fontSize: 12, color: C.muted },
  streakGoals: { flexDirection: "row", gap: 8 },
  goalDot: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.s3,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.border,
  },
  goalDotDone: { backgroundColor: C.acc, borderColor: C.acc },
  goalDotText: { fontSize: 12, fontWeight: "700", color: C.muted },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  statBox: {
    width: (width - 32 - 10) / 2 - 5,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },
  statNum: { fontSize: 26, fontWeight: "900" },
  statLabel: { fontSize: 11, color: C.muted },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: C.muted,
    textTransform: "uppercase",
  },

  weekCard: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  weekDayWrap: { alignItems: "center" },
  weekDot: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: C.s3,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.border,
  },
  weekDotDone: { backgroundColor: C.acc, borderColor: C.acc },
  weekDotToday: { borderColor: C.acc, borderWidth: 2 },
  weekDotText: { fontSize: 11, fontWeight: "700", color: C.muted },
  weekSub: { fontSize: 12, color: C.muted, textAlign: "center" },

  calCard: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
  },
  calHeader: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 8,
  },
  calDayLabel: {
    width: DAY_SIZE,
    textAlign: "center",
    fontSize: 10,
    fontWeight: "700",
    color: C.muted,
  },
  calGrid: { flexDirection: "row", flexWrap: "wrap" },
  calCell: {
    width: DAY_SIZE,
    height: DAY_SIZE,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
    borderRadius: 8,
  },
  calDone: { backgroundColor: C.acc },
  calRest: {
    backgroundColor: "#7c6aff20",
    borderWidth: 1,
    borderColor: "#7c6aff30",
  },
  calFailed: {
    backgroundColor: "#ff4d6d15",
    borderWidth: 1,
    borderColor: "#ff4d6d30",
  },
  calToday: { borderWidth: 2, borderColor: C.acc },
  calNum: { fontSize: 11, fontWeight: "600", color: C.muted },
  calDayNum: { fontSize: 8, color: C.acc, fontWeight: "700" },
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginTop: 10,
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendText: { fontSize: 10, color: C.muted },

  muscleCard: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  muscleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  muscleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: 72,
  },
  muscleDot: { width: 10, height: 10, borderRadius: 5 },
  muscleName: { fontSize: 12, color: C.text, fontWeight: "600" },
  muscleBarWrap: {
    flex: 1,
    height: 6,
    backgroundColor: C.s3,
    borderRadius: 3,
    overflow: "hidden",
  },
  muscleBar: { height: 6, borderRadius: 3 },
  musclePct: {
    width: 34,
    fontSize: 11,
    color: C.muted,
    textAlign: "right",
    fontWeight: "700",
  },
  emptyMuscle: { alignItems: "center", padding: 16, gap: 8 },
  emptyMuscleText: {
    fontSize: 13,
    color: C.muted,
    textAlign: "center",
  },

  alertsList: { gap: 8, marginBottom: 16 },
  alertCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: C.card,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
  },
  alertText: { flex: 1, fontSize: 13, color: C.text, lineHeight: 18 },

  achieveGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  achieveCard: {
    width: (width - 32 - 10) / 2 - 5,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    padding: 14,
    position: "relative",
  },
  achieveCardDone: {
    borderColor: "#e8ff4750",
    backgroundColor: "#e8ff4708",
  },
  achieveIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  achieveName: {
    fontWeight: "700",
    fontSize: 13,
    color: C.text,
    marginBottom: 3,
  },
  achieveDesc: {
    fontSize: 11,
    color: C.muted,
    lineHeight: 15,
    marginBottom: 8,
  },
  achieveBarBg: {
    height: 4,
    backgroundColor: C.s3,
    borderRadius: 2,
    overflow: "hidden",
  },
  achieveBar: { height: 4, backgroundColor: C.acc, borderRadius: 2 },
  achievePct: { fontSize: 10, color: C.muted, marginTop: 4 },
  achieveBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: C.acc,
    alignItems: "center",
    justifyContent: "center",
  },

  historyList: { gap: 8, marginBottom: 8 },
  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 12,
  },
  historyIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#e8ff4715",
    alignItems: "center",
    justifyContent: "center",
  },
  historyName: {
    fontWeight: "600",
    fontSize: 13,
    color: C.text,
    marginBottom: 2,
  },
  historyMeta: { fontSize: 11, color: C.muted },
  historyDate: { fontSize: 11, color: C.muted, fontWeight: "600" },
});