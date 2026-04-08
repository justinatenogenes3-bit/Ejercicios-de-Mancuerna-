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
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useApp, C } from "../../context/AppContext";
import { Badge, Card, ProgressBar } from "../../components/UI";
import { RootStackParamList } from "../../navigation/AppNavigator";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function RoutinesScreen() {
  const nav = useNavigation<Nav>();
  const { routines } = useApp();
  const [tab, setTab] = useState<"mis" | "catalogo">("mis");

  const myRoutines = routines;
  const customOnes = routines.filter((r) => r.isCustom);
  const displayList = tab === "catalogo" ? customOnes : myRoutines;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={{ flex: 1 }}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>MIS RUTINAS</Text>
          <Text style={styles.subtitle}>Elige tu entrenamiento de hoy</Text>

          {/* Tabs */}
          <View style={styles.tabRow}>
            {(["mis", "catalogo"] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.tab, tab === t && styles.tabActive]}
                onPress={() => setTab(t)}
              >
                <Text
                  style={[styles.tabText, tab === t && styles.tabTextActive]}
                >
                  {t === "mis" ? "Mis rutinas" : "Personalizadas"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {displayList.length === 0 && tab === "catalogo" ? (
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIcon}>
                <Ionicons name="barbell-outline" size={40} color={C.muted} />
              </View>
              <Text style={styles.emptyTitle}>Sin rutinas personalizadas</Text>
              <Text style={styles.emptyText}>
                Toca el botón + para crear tu primera rutina personalizada
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {displayList.map((routine, idx) => {
                const done = routine.exercises.filter((e) => e.done).length;
                const total = routine.exercises.length;
                const pct = total > 0 ? (done / total) * 100 : 0;
                const isToday = idx === 0 && tab === "mis";
                const iconColors = [C.acc, C.acc3, C.acc2];
                const iconBgs = ["#e8ff4718", "#7c6aff18", "#ff4d6d18"];
                const iconNames: any[] = [
                  "barbell-outline",
                  "fitness-outline",
                  "body-outline",
                ];

                return (
                  <Card
                    key={routine.id}
                    onPress={() =>
                      nav.navigate("RoutineDetail", { routineId: routine.id })
                    }
                    style={styles.card}
                  >
                    {/* FIX: Badges stacked vertically so they don't overlap */}
                    <View style={styles.badgeStack}>
                      {routine.isCustom && (
                        <Badge label="PERSONALIZADA" type="green" />
                      )}
                      {isToday && (
                        <View style={routine.isCustom ? { marginTop: 4 } : {}}>
                          <Badge label="HOY" type="lime" />
                        </View>
                      )}
                    </View>

                    <View
                      style={[
                        styles.cardHeader,
                        { paddingRight: routine.isCustom || isToday ? 100 : 0 },
                      ]}
                    >
                      <View
                        style={[
                          styles.iconWrap,
                          { backgroundColor: iconBgs[idx % 3] },
                        ]}
                      >
                        <Ionicons
                          name={iconNames[idx % 3]}
                          size={24}
                          color={iconColors[idx % 3]}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.routineName}>{routine.name}</Text>
                        <Text style={styles.routineMeta}>
                          {total} ejercicios · ~{routine.durationMin} min
                        </Text>
                        {routine.trainingDays && (
                          <Text style={styles.routineDays}>
                            {routine.trainingDays.join(" · ")}
                          </Text>
                        )}
                      </View>
                    </View>

                    {done > 0 || isToday ? (
                      <>
                        <ProgressBar pct={pct} style={{ marginTop: 4 }} />
                        <Text style={styles.progressText}>
                          {done === total && total > 0
                            ? "✅ Completada"
                            : `${done} / ${total} completados`}
                        </Text>
                      </>
                    ) : (
                      <Badge
                        label={idx === 1 ? "Próxima" : "Pendiente"}
                        type={idx === 1 ? "violet" : "muted"}
                      />
                    )}
                  </Card>
                );
              })}
            </View>
          )}

          {/* Espacio para el FAB */}
          <View style={{ height: 90 }} />
        </ScrollView>

        {/* FAB */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => nav.navigate("CreateRoutine")}
          activeOpacity={0.85}
        >
          <Ionicons name="add" size={28} color={C.bg} />
        </TouchableOpacity>
      </View>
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
  subtitle: { fontSize: 13, color: C.muted, marginBottom: 16 },

  tabRow: {
    flexDirection: "row",
    backgroundColor: C.s2,
    borderRadius: 12,
    padding: 4,
    marginBottom: 18,
    gap: 4,
  },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: "center" },
  tabActive: { backgroundColor: C.s3 },
  tabText: { fontSize: 13, color: C.muted, fontWeight: "500" },
  tabTextActive: { color: C.text, fontWeight: "600" },

  emptyWrap: { alignItems: "center", paddingVertical: 60 },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: C.s2,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: C.border,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: C.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 13,
    color: C.muted,
    textAlign: "center",
    maxWidth: 240,
  },

  list: { gap: 12 },
  card: { padding: 16 },

  // FIX: Badge stack positioned absolutely at top-right, stacked vertically
  badgeStack: {
    position: "absolute",
    top: 14,
    right: 14,
    zIndex: 1,
    alignItems: "flex-end",
    gap: 4,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  iconWrap: {
    width: 48,
    height: 48,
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
  routineDays: { fontSize: 11, color: C.acc3, marginTop: 2, fontWeight: "500" },
  progressText: { fontSize: 12, color: C.muted, marginTop: 5 },

  fab: {
    position: "absolute",
    bottom: 20,
    alignSelf: "center",
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: C.acc,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: C.acc,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
});
