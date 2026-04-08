import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  getDocs,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "./firebaseConfig";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
export const C = {
  bg: "#0c0c0f",
  s1: "#131318",
  s2: "#1a1a22",
  s3: "#242430",
  border: "#2a2a38",
  acc: "#e8ff47",
  acc2: "#ff4d6d",
  acc3: "#7c6aff",
  text: "#f0f0f8",
  muted: "#6b6b80",
  card: "#18181f",
  green: "#22c55e",
};

// ─── TYPES ────────────────────────────────────────────────────────────────────
export type MuscleGroup =
  | "Pecho"
  | "Espalda"
  | "Piernas"
  | "Hombros"
  | "Bíceps"
  | "Tríceps"
  | "Core";
export type Difficulty = "Principiante" | "Intermedio" | "Avanzado";
export type BadgeType = "lime" | "coral" | "violet" | "muted" | "green";

export interface User {
  id: string;
  name: string;
  username: string;
  email?: string;
  weightKg?: number;
  heightCm?: number;
  age?: number;
  targetWeight?: number;
  targetHeight?: number;
  goal?: string;
  bodyType?: string;
  avatarEmoji?: string;
  avatarUri?: string;
  plan?: "free" | "pro";
  datosCompleted?: boolean;
  notificationsEnabled?: boolean;
  xp?: number;
  level?: number;
}

export interface Exercise {
  id: string;
  emoji: string;
  name: string;
  muscleGroup: MuscleGroup;
  difficulty: Difficulty;
  description: string;
  sets: number;
  reps: number;
  restSeconds: number;
  secondaryMuscles: string[];
  steps: string[];
  commonErrors: string;
  videoUrl?: string;
}

export interface RoutineExercise {
  exerciseId: string;
  sets: number;
  reps: number;
  weightKg?: number;
  done?: boolean;
  active?: boolean;
}

export interface Routine {
  id: string;
  emoji: string;
  name: string;
  category: string;
  durationMin: number;
  exercises: RoutineExercise[];
  createdAt: string;
  isCustom?: boolean;
  trainingDays?: string[];
  restDays?: string[];
  durationMonths?: number;
  progressiveWeight?: boolean;
  muscleGroups?: MuscleGroup[];
}

export interface WorkoutSession {
  id: string;
  routineId: string;
  routineName: string;
  durationMin: number;
  kcal: number;
  totalSeries: number;
  completedAt: string;
  musclesWorked?: string[];
}

export interface Achievement {
  id: string;
  emoji: string;
  name: string;
  description: string;
  unlocked: boolean;
  progress?: number;
  goal?: number;
}

// ─── FALLBACK DATA ────────────────────────────────────────────────────────────
export const FALLBACK_EXERCISES: Exercise[] = [
  {
    id: "e1",
    emoji: "🏋️",
    name: "Press con Mancuerna",
    muscleGroup: "Pecho",
    difficulty: "Intermedio",
    description: "Ejercicio fundamental para pecho con mancuernas.",
    sets: 4,
    reps: 10,
    restSeconds: 60,
    secondaryMuscles: ["Tríceps braquial", "Deltoides anterior"],
    steps: [
      "Acuéstate en un banco.",
      "Empuja las mancuernas.",
      "Baja controlado.",
      "Mantén los codos.",
    ],
    commonErrors: "No arquear la espalda",
    videoUrl: "",
  },
  {
    id: "e2",
    emoji: "💪",
    name: "Curl de Bíceps",
    muscleGroup: "Bíceps",
    difficulty: "Principiante",
    description: "El ejercicio clásico para los bíceps.",
    sets: 3,
    reps: 12,
    restSeconds: 45,
    secondaryMuscles: ["Braquial"],
    steps: ["Sostén mancuernas.", "Flexiona.", "Aprieta.", "Baja."],
    commonErrors: "No balancear",
    videoUrl: "",
  },
  {
    id: "e3",
    emoji: "🦵",
    name: "Sentadilla con Mancuernas",
    muscleGroup: "Piernas",
    difficulty: "Intermedio",
    description: "Sentadilla con mancuernas.",
    sets: 4,
    reps: 12,
    restSeconds: 90,
    secondaryMuscles: ["Glúteos", "Core"],
    steps: [
      "Pies separados.",
      "Desciende.",
      "Espalda recta.",
      "Empuja talones.",
    ],
    commonErrors: "No doblar espalda",
    videoUrl: "",
  },
  {
    id: "e4",
    emoji: "🔼",
    name: "Press de Hombros",
    muscleGroup: "Hombros",
    difficulty: "Intermedio",
    description: "Press sobre la cabeza.",
    sets: 3,
    reps: 10,
    restSeconds: 60,
    secondaryMuscles: ["Tríceps"],
    steps: ["Codos a 90°.", "Empuja arriba.", "Baja.", "Core activo."],
    commonErrors: "No arquear lumbar",
    videoUrl: "",
  },
  {
    id: "e5",
    emoji: "🔩",
    name: "Remo con Mancuerna",
    muscleGroup: "Espalda",
    difficulty: "Intermedio",
    description: "Remo unilateral.",
    sets: 4,
    reps: 10,
    restSeconds: 60,
    secondaryMuscles: ["Bíceps", "Romboides"],
    steps: [
      "Apoya en banco.",
      "Jala hacia cadera.",
      "Aprieta espalda.",
      "Baja.",
    ],
    commonErrors: "No rotar torso",
    videoUrl: "",
  },
  {
    id: "e6",
    emoji: "💎",
    name: "Extensión de Tríceps",
    muscleGroup: "Tríceps",
    difficulty: "Principiante",
    description: "Extensión sobre la cabeza.",
    sets: 3,
    reps: 12,
    restSeconds: 45,
    secondaryMuscles: ["Ancóneo"],
    steps: [
      "Sostén mancuerna.",
      "Codos al frente.",
      "Baja detrás.",
      "Extiende.",
    ],
    commonErrors: "No abrir codos",
    videoUrl: "",
  },
];

const FALLBACK_ROUTINES: Routine[] = [
  {
    id: "r1",
    emoji: "🏋️",
    name: "Fuerza — Pecho y Tríceps",
    category: "Fuerza",
    durationMin: 52,
    createdAt: new Date().toISOString(),
    exercises: [
      { exerciseId: "e1", sets: 4, reps: 10, weightKg: 16, done: false },
      { exerciseId: "e6", sets: 3, reps: 12, weightKg: 12, done: false },
      { exerciseId: "e2", sets: 3, reps: 10, weightKg: 10, done: false },
      { exerciseId: "e4", sets: 3, reps: 10, weightKg: 14, done: false },
    ],
  },
  {
    id: "r2",
    emoji: "🦵",
    name: "Hipertrofia — Piernas",
    category: "Hipertrofia",
    durationMin: 45,
    createdAt: new Date().toISOString(),
    exercises: [
      { exerciseId: "e3", sets: 4, reps: 12, weightKg: 20, done: false },
      { exerciseId: "e2", sets: 3, reps: 15, weightKg: 8, done: false },
    ],
  },
  {
    id: "r3",
    emoji: "💪",
    name: "Full Body Mancuernas",
    category: "Fuerza",
    durationMin: 60,
    createdAt: new Date().toISOString(),
    exercises: [
      { exerciseId: "e1", sets: 3, reps: 10, weightKg: 14, done: false },
      { exerciseId: "e3", sets: 3, reps: 12, weightKg: 18, done: false },
      { exerciseId: "e2", sets: 3, reps: 12, weightKg: 10, done: false },
      { exerciseId: "e5", sets: 3, reps: 10, weightKg: 16, done: false },
      { exerciseId: "e4", sets: 3, reps: 10, weightKg: 12, done: false },
      { exerciseId: "e6", sets: 3, reps: 12, weightKg: 10, done: false },
    ],
  },
];

const FALLBACK_ACHIEVEMENTS: Achievement[] = [
  {
    id: "a1",
    emoji: "🏆",
    name: "Semana de Hierro",
    description: "7 entrenamientos seguidos",
    unlocked: false,
    progress: 0,
    goal: 7,
  },
  {
    id: "a2",
    emoji: "💪",
    name: "Primer Mes",
    description: "30 días con RepForce",
    unlocked: false,
    progress: 0,
    goal: 30,
  },
  {
    id: "a3",
    emoji: "🌟",
    name: "Centurión",
    description: "100 sesiones completadas",
    unlocked: false,
    progress: 0,
    goal: 100,
  },
  {
    id: "a4",
    emoji: "🔥",
    name: "Racha Imparable",
    description: "14 días consecutivos",
    unlocked: false,
    progress: 0,
    goal: 14,
  },
];

// ─── XP / LEVEL ───────────────────────────────────────────────────────────────
export function calcLevel(xp: number): {
  level: number;
  label: string;
  nextXp: number;
  currentXp: number;
} {
  const thresholds = [
    0, 100, 250, 500, 900, 1400, 2000, 2800, 3800, 5000, 7000,
  ];
  const labels = [
    "Novato",
    "Aprendiz",
    "Constante",
    "Dedicado",
    "Atleta",
    "Guerrero",
    "Élite",
    "Máquina",
    "Leyenda",
    "Inmortal",
    "Dios del Gym",
  ];
  let level = 0;
  for (let i = 0; i < thresholds.length; i++) {
    if (xp >= thresholds[i]) level = i;
    else break;
  }
  const currentXp = xp - thresholds[level];
  const nextXp =
    (thresholds[level + 1] ?? thresholds[thresholds.length - 1]) -
    thresholds[level];
  return { level: level + 1, label: labels[level], nextXp, currentXp };
}

// ─── STREAK CALCULATION ───────────────────────────────────────────────────────
export function calcStreak(sessions: WorkoutSession[]): number {
  if (sessions.length === 0) return 0;

  const uniqueDays = new Set<string>(
    sessions.map((s) => {
      const d = new Date(s.completedAt);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }),
  );

  const today = new Date();
  let streak = 0;
  let checking = new Date(today);

  while (true) {
    const key = `${checking.getFullYear()}-${String(checking.getMonth() + 1).padStart(2, "0")}-${String(checking.getDate()).padStart(2, "0")}`;
    if (uniqueDays.has(key)) {
      streak++;
      checking.setDate(checking.getDate() - 1);
    } else {
      break;
    }
  }

  return Math.max(streak, sessions.length > 0 ? 1 : 0);
}

// ─── CALENDAR DATA BUILDER ────────────────────────────────────────────────────
export interface CalendarDay {
  d: number;
  done?: boolean;
  rest?: boolean;
  today?: boolean;
  failed?: boolean;
}

export function buildCalendarData(
  sessions: WorkoutSession[],
): (CalendarDay | null)[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayDate = now.getDate();

  const sessionDays = new Set<number>();
  sessions.forEach((s) => {
    const d = new Date(s.completedAt);
    if (d.getFullYear() === year && d.getMonth() === month) {
      sessionDays.add(d.getDate());
    }
  });

  const firstDay = new Date(year, month, 1).getDay();
  const offset = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const result: (CalendarDay | null)[] = [];
  for (let i = 0; i < offset; i++) result.push(null);

  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = d === todayDate;
    const hasDone = sessionDays.has(d);
    const isRest = d < todayDate && !hasDone && d % 3 === 0;
    const isFailed = d < todayDate && !hasDone && !isRest;

    result.push({
      d,
      done: hasDone,
      rest: isRest && !isToday,
      failed: isFailed && !isToday && sessions.length > 0,
      today: isToday,
    });
  }

  return result;
}

// ─── MUSCLE PROGRESS ──────────────────────────────────────────────────────────
export interface MuscleProgress {
  name: string;
  pct: number;
  sessions: number;
}

export function calcMuscleProgress(
  sessions: WorkoutSession[],
  exercises: Exercise[],
): MuscleProgress[] {
  const counts: Record<string, number> = {};

  sessions.forEach((s) => {
    (s.musclesWorked ?? []).forEach((m) => {
      counts[m] = (counts[m] ?? 0) + 1;
    });
  });

  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;

  const muscles = [
    "Pecho",
    "Espalda",
    "Piernas",
    "Hombros",
    "Bíceps",
    "Tríceps",
    "Core",
  ];
  return muscles.map((m) => ({
    name: m,
    sessions: counts[m] ?? 0,
    pct: Math.min(Math.round(((counts[m] ?? 0) / total) * 100), 100),
  }));
}

// ─── CONTEXT ──────────────────────────────────────────────────────────────────
interface AppState {
  currentUser: User | null;
  authLoading: boolean;
  dataLoading: boolean;
  exercises: Exercise[];
  routines: Routine[];
  sessions: WorkoutSession[];
  achievements: Achievement[];
  login: (u: string, p: string) => boolean;
  logout: () => void;
  register: (data: Omit<User, "id">) => void;
  updateUser: (updates: Partial<User>) => Promise<void>;
  addSession: (s: Omit<WorkoutSession, "id">) => Promise<void>;
  addRoutine: (r: Omit<Routine, "id">) => Promise<void>;
  markExerciseDone: (routineId: string, exerciseIndex: number) => void;
  resetRoutine: (routineId: string) => void;
  totalSessions: number;
  totalKcal: number;
  streakDays: number;
  weekMinutes: number;
  totalXp: number;
}

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);
  const [exercises, setExercises] = useState<Exercise[]>(FALLBACK_EXERCISES);
  const [routines, setRoutines] = useState<Routine[]>(FALLBACK_ROUTINES);
  // FIX: sessions starts empty, gets populated from Firestore real-time listener
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>(
    FALLBACK_ACHIEVEMENTS,
  );

  // Keep a ref to current sessions for use inside callbacks without stale closure
  const sessionsRef = React.useRef<WorkoutSession[]>([]);
  useEffect(() => {
    sessionsRef.current = sessions;
  }, [sessions]);

  // ── Auth listener ──────────────────────────────────────────────────────────
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userRef = doc(db, "users", firebaseUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const data = userSnap.data();
          setCurrentUser({
            id: firebaseUser.uid,
            name: data.name ?? firebaseUser.displayName ?? "Usuario",
            username: data.username ?? firebaseUser.email?.split("@")[0] ?? "",
            email: data.email ?? firebaseUser.email ?? "",
            avatarEmoji: data.avatarEmoji ?? "👤",
            avatarUri: data.avatarUri ?? undefined,
            weightKg: data.weightKg ?? undefined,
            heightCm: data.heightCm ?? undefined,
            age: data.age ?? undefined,
            goal: data.goal ?? undefined,
            bodyType: data.bodyType ?? undefined,
            targetWeight: data.targetWeight ?? undefined,
            targetHeight: data.targetHeight ?? undefined,
            plan: data.plan ?? "free",
            datosCompleted: data.datosCompleted ?? false,
            notificationsEnabled: data.notificationsEnabled ?? true,
            xp: data.xp ?? 0,
            level: data.level ?? 1,
          });
        } else {
          const newUser: Omit<User, "id"> = {
            name:
              firebaseUser.displayName ??
              firebaseUser.email?.split("@")[0] ??
              "Usuario",
            username: firebaseUser.email?.split("@")[0] ?? "",
            email: firebaseUser.email ?? "",
            avatarEmoji: "👤",
            plan: "free",
            datosCompleted: false,
            notificationsEnabled: true,
            xp: 0,
            level: 1,
          };
          await setDoc(userRef, { ...newUser, createdAt: serverTimestamp() });
          setCurrentUser({ id: firebaseUser.uid, ...newUser });
          await initUserRoutines(firebaseUser.uid);
          await initUserAchievements(firebaseUser.uid);
        }

        loadUserData(firebaseUser.uid);
      } else {
        setCurrentUser(null);
        setSessions([]);
        setRoutines(FALLBACK_ROUTINES);
        setAchievements(FALLBACK_ACHIEVEMENTS);
      }
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  // ── Ejercicios globales ────────────────────────────────────────────────────
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "exercises"),
      (snap) => {
        if (!snap.empty) {
          setExercises(
            snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Exercise),
          );
        }
        setDataLoading(false);
      },
      () => setDataLoading(false),
    );
    return unsub;
  }, []);

  const initUserRoutines = async (uid: string) => {
    const templatesSnap = await getDocs(collection(db, "routines_template"));
    for (const tDoc of templatesSnap.docs) {
      await setDoc(doc(db, "users", uid, "routines", tDoc.id), {
        ...tDoc.data(),
        createdAt: serverTimestamp(),
      });
    }
    if (templatesSnap.empty) {
      for (const r of FALLBACK_ROUTINES) {
        const { id, ...data } = r;
        await setDoc(doc(db, "users", uid, "routines", id), data);
      }
    }
  };

  const initUserAchievements = async (uid: string) => {
    for (const a of FALLBACK_ACHIEVEMENTS) {
      const { id, ...data } = a;
      await setDoc(doc(db, "users", uid, "achievements", id), data);
    }
  };

  const loadUserData = (uid: string) => {
    // Real-time listener for routines
    onSnapshot(collection(db, "users", uid, "routines"), (snap) => {
      if (!snap.empty) {
        setRoutines(
          snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Routine),
        );
      }
    });

    // FIX: Real-time listener for sessions — this is the key fix for stats not updating
    const sessionsQuery = query(
      collection(db, "users", uid, "sessions"),
      orderBy("completedAt", "desc"),
    );
    onSnapshot(sessionsQuery, (snap) => {
      // Map Firestore Timestamp → ISO string so comparisons work correctly
      const mapped = snap.docs.map((d) => {
        const data = d.data();
        let completedAt = data.completedAt;
        // Firestore serverTimestamp returns a Timestamp object, convert it
        if (completedAt && typeof completedAt.toDate === "function") {
          completedAt = completedAt.toDate().toISOString();
        } else if (!completedAt) {
          completedAt = new Date().toISOString();
        }
        return { id: d.id, ...data, completedAt } as WorkoutSession;
      });
      setSessions(mapped);
    });

    // Real-time listener for achievements
    onSnapshot(collection(db, "users", uid, "achievements"), (snap) => {
      if (!snap.empty) {
        setAchievements(
          snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Achievement),
        );
      }
    });
  };

  // ── Auth helpers ──────────────────────────────────────────────────────────
  const login = (_u: string, _p: string): boolean => true;
  const register = (_data: Omit<User, "id">): void => {};
  const logout = () => signOut(auth);

  const updateUser = async (updates: Partial<User>) => {
    if (!currentUser) return;
    setCurrentUser((prev) => (prev ? { ...prev, ...updates } : prev));
    await updateDoc(doc(db, "users", currentUser.id), updates as any);
  };

  // ── Agregar sesión ────────────────────────────────────────────────────────
  const addSession = async (s: Omit<WorkoutSession, "id">) => {
    if (!currentUser) return;

    // Use ISO string so it's immediately usable before Firestore syncs back
    const now = new Date().toISOString();

    await addDoc(collection(db, "users", currentUser.id, "sessions"), {
      ...s,
      completedAt: serverTimestamp(),
    });

    // Optimistically update sessions in state immediately
    const optimistic: WorkoutSession = {
      id: `temp_${Date.now()}`,
      ...s,
      completedAt: now,
    };
    setSessions((prev) => [optimistic, ...prev]);

    // +XP por sesión completada
    const xpGain = 50 + Math.floor(s.durationMin / 10) * 5;
    const newXp = (currentUser.xp ?? 0) + xpGain;
    await updateDoc(doc(db, "users", currentUser.id), { xp: newXp });
    setCurrentUser((prev) => (prev ? { ...prev, xp: newXp } : prev));

    await checkAndUpdateAchievements(
      currentUser.id,
      sessionsRef.current.length + 1,
    );
  };

  // ── Agregar rutina personalizada ──────────────────────────────────────────
  const addRoutine = async (r: Omit<Routine, "id">) => {
    if (!currentUser) return;
    await addDoc(collection(db, "users", currentUser.id, "routines"), {
      ...r,
      createdAt: serverTimestamp(),
      isCustom: true,
    });
  };

  const checkAndUpdateAchievements = async (uid: string, totalSess: number) => {
    const snap = await getDocs(collection(db, "users", uid, "achievements"));
    const currentSessions = sessionsRef.current;
    for (const aDoc of snap.docs) {
      if (aDoc.id === "a3") {
        const newProgress = Math.min(totalSess, 100);
        await updateDoc(aDoc.ref, {
          progress: newProgress,
          unlocked: newProgress >= 100,
        });
      }
      if (aDoc.id === "a1") {
        const streak = calcStreak(currentSessions);
        await updateDoc(aDoc.ref, {
          progress: Math.min(streak, 7),
          unlocked: streak >= 7,
        });
      }
      if (aDoc.id === "a4") {
        const streak = calcStreak(currentSessions);
        await updateDoc(aDoc.ref, {
          progress: Math.min(streak, 14),
          unlocked: streak >= 14,
        });
      }
    }
  };

  const markExerciseDone = async (routineId: string, exerciseIndex: number) => {
    if (!currentUser) return;
    setRoutines((prev) =>
      prev.map((r) => {
        if (r.id !== routineId) return r;
        const exs = r.exercises.map((e, i) => {
          if (i === exerciseIndex) return { ...e, done: true, active: false };
          if (i === exerciseIndex + 1) return { ...e, active: true };
          return e;
        });
        return { ...r, exercises: exs };
      }),
    );

    const routine = routines.find((r) => r.id === routineId);
    if (routine) {
      const updatedExercises = routine.exercises.map((e, i) => {
        if (i === exerciseIndex) return { ...e, done: true, active: false };
        if (i === exerciseIndex + 1) return { ...e, active: true };
        return e;
      });
      await updateDoc(doc(db, "users", currentUser.id, "routines", routineId), {
        exercises: updatedExercises,
      });
    }
  };

  const resetRoutine = async (routineId: string) => {
    if (!currentUser) return;
    setRoutines((prev) =>
      prev.map((r) => {
        if (r.id !== routineId) return r;
        return {
          ...r,
          exercises: r.exercises.map((e, i) => ({
            ...e,
            done: false,
            active: i === 0,
          })),
        };
      }),
    );

    const routine = routines.find((r) => r.id === routineId);
    if (routine) {
      const resetExercises = routine.exercises.map((e, i) => ({
        ...e,
        done: false,
        active: i === 0,
      }));
      await updateDoc(doc(db, "users", currentUser.id, "routines", routineId), {
        exercises: resetExercises,
      });
    }
  };

  // ── Computed stats — derived from live sessions state ─────────────────────
  const totalSessions = sessions.length;
  const totalKcal = sessions.reduce((acc, s) => acc + (s.kcal ?? 0), 0);
  const streakDays = calcStreak(sessions);
  const oneWeekAgo = new Date(Date.now() - 7 * 86400000);
  const weekMinutes = sessions
    .filter((s) => {
      try {
        return new Date(s.completedAt) > oneWeekAgo;
      } catch {
        return false;
      }
    })
    .reduce((acc, s) => acc + (s.durationMin ?? 0), 0);
  const totalXp = currentUser?.xp ?? 0;

  return (
    <AppContext.Provider
      value={{
        currentUser,
        authLoading,
        dataLoading,
        exercises,
        routines,
        sessions,
        achievements,
        login,
        logout,
        register,
        updateUser,
        addSession,
        addRoutine,
        markExerciseDone,
        resetRoutine,
        totalSessions,
        totalKcal,
        streakDays,
        weekMinutes,
        totalXp,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};

export const BADGE_COLORS: Record<BadgeType, { bg: string; color: string }> = {
  lime: { bg: "#e8ff4720", color: "#e8ff47" },
  coral: { bg: "#ff4d6d20", color: "#ff4d6d" },
  violet: { bg: "#7c6aff20", color: "#7c6aff" },
  muted: { bg: "#242430", color: "#6b6b80" },
  green: { bg: "#22c55e20", color: "#22c55e" },
};

export const MUSCLE_BADGE: Record<string, BadgeType> = {
  Pecho: "coral",
  Espalda: "violet",
  Piernas: "lime",
  Hombros: "coral",
  Bíceps: "violet",
  Tríceps: "lime",
  Core: "muted",
};
