import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { Video, ResizeMode, AVPlaybackStatus } from "expo-av";
import * as ScreenOrientation from "expo-screen-orientation";
import { useApp, C } from "../../context/AppContext";
import { Badge } from "../../components/UI";
import { RootStackParamList } from "../../navigation/AppNavigator";

type Route = RouteProp<RootStackParamList, "ExerciseDetail">;

const { width: SCREEN_W } = Dimensions.get("window");
const VIDEO_H = SCREEN_W * (9 / 16);

export default function ExerciseDetailScreen() {
  const nav = useNavigation();
  const route = useRoute<Route>();
  const { exercises } = useApp();

  const exercise = exercises.find((e) => e.id === route.params.exerciseId);

  // ── Video state ───────────────────────────────────────────────────────────
  const videoRef = useRef<Video>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0-1
  const [duration, setDuration] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [isMaximized, setIsMaximized] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>();

  const showControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (isPlaying) setControlsVisible(false);
    }, 3000);
  }, [isPlaying]);

  const handleVideoPress = () => {
    showControls();
  };

  const handlePlaybackUpdate = (status: AVPlaybackStatus) => {
    if (!status.isLoaded) return;
    setIsPlaying(status.isPlaying ?? false);
    if (status.durationMillis) {
      setDuration(status.durationMillis);
      setProgress((status.positionMillis ?? 0) / status.durationMillis);
    }
  };

  const togglePlay = async () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      await videoRef.current.pauseAsync();
      setControlsVisible(true); // keep visible when paused
    } else {
      await videoRef.current.playAsync();
      showControls();
    }
  };

  const handleMaximize = async () => {
    if (!isMaximized) {
      await ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.LANDSCAPE,
      );
    } else {
      await ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.PORTRAIT_UP,
      );
    }
    setIsMaximized(!isMaximized);
    showControls();
  };

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    return `${m}:${String(s % 60).padStart(2, "0")}`;
  };

  if (!exercise) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={{ color: C.text, padding: 20 }}>
          Ejercicio no encontrado
        </Text>
      </SafeAreaView>
    );
  }

  const diffColor =
    exercise.difficulty === "Avanzado"
      ? C.acc2
      : exercise.difficulty === "Intermedio"
        ? C.acc
        : C.green;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Back */}
        <TouchableOpacity style={styles.backBtn} onPress={() => nav.goBack()}>
          <Ionicons name="arrow-back" size={20} color={C.text} />
        </TouchableOpacity>

        {/* ── VIDEO PLAYER ── */}
        {exercise.videoUrl ? (
          <View
            style={[styles.videoContainer, isMaximized && styles.videoFull]}
          >
            <TouchableWithoutFeedback onPress={handleVideoPress}>
              <View style={styles.videoInner}>
                <Video
                  ref={videoRef}
                  source={{ uri: exercise.videoUrl }}
                  style={StyleSheet.absoluteFill}
                  resizeMode={
                    isMaximized ? ResizeMode.CONTAIN : ResizeMode.COVER
                  }
                  isLooping
                  onPlaybackStatusUpdate={handlePlaybackUpdate}
                />

                {/* Controls overlay — only play/pause + maximize + progress bar */}
                {controlsVisible && (
                  <View style={styles.controlsOverlay}>
                    {/* Center play/pause button */}
                    <TouchableOpacity
                      style={styles.playBtn}
                      onPress={togglePlay}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={isPlaying ? "pause" : "play"}
                        size={28}
                        color={C.bg}
                      />
                    </TouchableOpacity>

                    {/* Bottom bar: progress + maximize */}
                    <View style={styles.bottomBar}>
                      {/* Progress bar */}
                      <View style={styles.progressTrack}>
                        <View
                          style={[
                            styles.progressFill,
                            { width: `${progress * 100}%` },
                          ]}
                        />
                        {/* Scrubber dot */}
                        <View
                          style={[
                            styles.scrubberDot,
                            { left: `${progress * 100}%` },
                          ]}
                        />
                      </View>

                      {/* Time */}
                      <Text style={styles.timeText}>
                        {formatTime(duration * progress)} /{" "}
                        {formatTime(duration)}
                      </Text>

                      {/* Maximize button */}
                      <TouchableOpacity
                        style={styles.maximizeBtn}
                        onPress={handleMaximize}
                        activeOpacity={0.8}
                      >
                        <Ionicons
                          name={isMaximized ? "contract" : "expand"}
                          size={18}
                          color={C.acc}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            </TouchableWithoutFeedback>
          </View>
        ) : (
          /* Placeholder when no video */
          <View style={styles.videoPlaceholder}>
            <Ionicons name="videocam-off-outline" size={40} color={C.muted} />
            <Text style={styles.videoPlaceholderText}>
              Sin video disponible
            </Text>
          </View>
        )}

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.name}>{exercise.name}</Text>

          <View style={styles.badges}>
            <Badge label={exercise.muscleGroup} type="lime" />
            <View style={[styles.diffBadge, { borderColor: diffColor + "60" }]}>
              <Ionicons name="flash-outline" size={12} color={diffColor} />
              <Text style={[styles.diffText, { color: diffColor }]}>
                {exercise.difficulty}
              </Text>
            </View>
          </View>

          <Text style={styles.description}>{exercise.description}</Text>

          {/* Stats row */}
          <View style={styles.statsRow}>
            {[
              {
                icon: "layers-outline" as const,
                val: `${exercise.sets}`,
                label: "Series",
              },
              {
                icon: "repeat-outline" as const,
                val: `${exercise.reps}`,
                label: "Reps",
              },
              {
                icon: "timer-outline" as const,
                val: `${exercise.restSeconds}s`,
                label: "Descanso",
              },
            ].map((s) => (
              <View key={s.label} style={styles.statBox}>
                <Ionicons name={s.icon} size={18} color={C.acc} />
                <Text style={styles.statVal}>{s.val}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>

          {/* Steps */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="list-outline" size={16} color={C.muted} />
              <Text style={styles.sectionTitle}>PASOS</Text>
            </View>
            {exercise.steps.map((step, i) => (
              <View key={i} style={styles.stepRow}>
                <View style={styles.stepNum}>
                  <Text style={styles.stepNumText}>{i + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>

          {/* Secondary muscles */}
          {exercise.secondaryMuscles.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="body-outline" size={16} color={C.muted} />
                <Text style={styles.sectionTitle}>MÚSCULOS SECUNDARIOS</Text>
              </View>
              <View style={styles.muscleChips}>
                {exercise.secondaryMuscles.map((m) => (
                  <View key={m} style={styles.chip}>
                    <Text style={styles.chipText}>{m}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Common errors */}
          {exercise.commonErrors && (
            <View style={styles.errorCard}>
              <Ionicons name="warning-outline" size={16} color={C.acc2} />
              <View style={{ flex: 1 }}>
                <Text style={styles.errorTitle}>ERROR COMÚN</Text>
                <Text style={styles.errorText}>{exercise.commonErrors}</Text>
              </View>
            </View>
          )}

          <View style={{ height: 32 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },

  backBtn: {
    position: "absolute",
    top: 12,
    left: 16,
    zIndex: 10,
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "rgba(12,12,15,0.75)",
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },

  // ── Video ──────────────────────────────────────────────────────────────────
  videoContainer: {
    width: SCREEN_W,
    height: VIDEO_H,
    backgroundColor: "#000",
    overflow: "hidden",
  },
  videoFull: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
    zIndex: 100,
  },
  videoInner: { flex: 1 },

  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },

  // Play/Pause center button
  playBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: C.acc,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: C.acc,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
  },

  // Bottom bar
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 10,
    paddingTop: 6,
    backgroundColor: "rgba(0,0,0,0.5)",
    gap: 8,
  },

  // Progress bar
  progressTrack: {
    flex: 1,
    height: 3,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 2,
    position: "relative",
  },
  progressFill: {
    height: 3,
    backgroundColor: C.acc,
    borderRadius: 2,
  },
  scrubberDot: {
    position: "absolute",
    top: -4,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: C.acc,
    marginLeft: -5,
    shadowColor: C.acc,
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 4,
  },

  timeText: {
    fontSize: 11,
    color: "rgba(255,255,255,0.75)",
    fontWeight: "600",
    minWidth: 70,
    textAlign: "right",
  },

  // Maximize button
  maximizeBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "rgba(232,255,71,0.15)",
    borderWidth: 1,
    borderColor: "rgba(232,255,71,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },

  videoPlaceholder: {
    width: SCREEN_W,
    height: VIDEO_H,
    backgroundColor: C.s1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  videoPlaceholderText: { color: C.muted, fontSize: 13 },

  // ── Content ──────────────────────────────────────────────────────────────
  content: { padding: 20 },

  name: {
    fontSize: 26,
    fontWeight: "900",
    color: C.text,
    marginBottom: 10,
    lineHeight: 30,
  },

  badges: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
    alignItems: "center",
  },
  diffBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: "transparent",
  },
  diffText: { fontSize: 12, fontWeight: "600" },

  description: {
    fontSize: 14,
    color: C.muted,
    lineHeight: 21,
    marginBottom: 18,
  },

  statsRow: {
    flexDirection: "row",
    backgroundColor: C.s2,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 22,
    overflow: "hidden",
  },
  statBox: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    gap: 4,
    borderRightWidth: 1,
    borderColor: C.border,
  },
  statVal: { fontSize: 20, fontWeight: "900", color: C.text },
  statLabel: { fontSize: 11, color: C.muted },

  section: { marginBottom: 22 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: C.muted,
  },

  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 10,
  },
  stepNum: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: C.acc,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  stepNumText: { fontSize: 12, fontWeight: "900", color: C.bg },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: C.text,
    lineHeight: 21,
    paddingTop: 3,
  },

  muscleChips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: C.s3,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
  },
  chipText: { fontSize: 12, color: C.text, fontWeight: "500" },

  errorCard: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#ff4d6d12",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#ff4d6d30",
    padding: 14,
    alignItems: "flex-start",
  },
  errorTitle: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    color: C.acc2,
    marginBottom: 4,
  },
  errorText: { fontSize: 13, color: C.text, lineHeight: 19 },
});
