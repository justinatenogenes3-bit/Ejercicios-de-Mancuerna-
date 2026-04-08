const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json"); // descarga desde Firebase Console

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: "repforce-4243a.firebasestorage.app",
});

const db = admin.firestore();
const auth = admin.auth();

// ─── DATOS ────────────────────────────────────────────────────────────────────

const exercises = [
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
      "Acuéstate en un banco con una mancuerna en cada mano.",
      "Empuja las mancuernas hacia arriba hasta extender los brazos.",
      "Baja de forma controlada hasta sentir estiramiento en el pecho.",
      "Mantén los codos a 45–75° del torso.",
    ],
    commonErrors: "No arquear la espalda · No dejar caer los codos",
    videoUrl: "", // se llena después con la URL de Storage
  },
  {
    id: "e2",
    emoji: "💪",
    name: "Curl de Bíceps",
    muscleGroup: "Bíceps",
    difficulty: "Principiante",
    description: "El ejercicio clásico para desarrollar los bíceps.",
    sets: 3,
    reps: 12,
    restSeconds: 45,
    secondaryMuscles: ["Braquial", "Supinador largo"],
    steps: [
      "De pie, sostén una mancuerna en cada mano con agarre supino.",
      "Mantén los codos pegados y flexiona los brazos hacia arriba.",
      "Aprieta el bíceps en la posición más alta durante 1 segundo.",
      "Baja lentamente hasta la posición inicial.",
    ],
    commonErrors: "No balancear el torso · No soltar los codos",
    videoUrl: "",
  },
  {
    id: "e3",
    emoji: "🦵",
    name: "Sentadilla con Mancuernas",
    muscleGroup: "Piernas",
    difficulty: "Intermedio",
    description: "Versión con mancuernas de la sentadilla.",
    sets: 4,
    reps: 12,
    restSeconds: 90,
    secondaryMuscles: ["Glúteos", "Isquiotibiales", "Core"],
    steps: [
      "De pie con pies a la anchura de los hombros.",
      "Desciende flexionando rodillas y caderas.",
      "Mantén la espalda recta y el pecho hacia arriba.",
      "Empuja desde los talones para volver.",
    ],
    commonErrors: "No doblar la espalda · No dejar caer las rodillas",
    videoUrl: "",
  },
  {
    id: "e4",
    emoji: "🔼",
    name: "Press de Hombros",
    muscleGroup: "Hombros",
    difficulty: "Intermedio",
    description: "Presión sobre la cabeza con mancuernas.",
    sets: 3,
    reps: 10,
    restSeconds: 60,
    secondaryMuscles: ["Tríceps", "Trapecio superior"],
    steps: [
      "Lleva las mancuernas a la altura de los hombros con codos a 90°.",
      "Empuja hacia arriba hasta extender los brazos.",
      "Baja de forma controlada.",
      "Mantén el core activo.",
    ],
    commonErrors: "No arquear la espalda lumbar · No usar demasiado impulso",
    videoUrl: "",
  },
  {
    id: "e5",
    emoji: "🔩",
    name: "Remo con Mancuerna",
    muscleGroup: "Espalda",
    difficulty: "Intermedio",
    description: "Remo unilateral apoyado en banco.",
    sets: 4,
    reps: 10,
    restSeconds: 60,
    secondaryMuscles: ["Bíceps", "Romboides", "Trapecio medio"],
    steps: [
      "Apoya una rodilla y una mano en el banco.",
      "Jala la mancuerna hacia la cadera.",
      "Aprieta los músculos de la espalda.",
      "Baja lentamente.",
    ],
    commonErrors: "No rotar el torso · No usar inercia excesiva",
    videoUrl: "",
  },
  {
    id: "e6",
    emoji: "💎",
    name: "Extensión de Tríceps",
    muscleGroup: "Tríceps",
    difficulty: "Principiante",
    description: "Extensión sobre la cabeza con mancuerna.",
    sets: 3,
    reps: 12,
    restSeconds: 45,
    secondaryMuscles: ["Ancóneo"],
    steps: [
      "Siéntate y sujeta una mancuerna con ambas manos sobre la cabeza.",
      "Mantén los codos apuntando al frente.",
      "Flexiona los codos bajando la mancuerna.",
      "Extiende los brazos apretando el tríceps.",
    ],
    commonErrors: "No abrir los codos · No usar peso excesivo",
    videoUrl: "",
  },
];

const routines = [
  {
    id: "r1",
    emoji: "🏋️",
    name: "Fuerza — Pecho y Tríceps",
    category: "Fuerza",
    durationMin: 52,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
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
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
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
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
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

const achievements = [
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

// ─── IMPORTAR ─────────────────────────────────────────────────────────────────

async function importData() {
  console.log("🚀 Iniciando importación a Firebase...\n");

  // Ejercicios
  console.log("📦 Importando ejercicios...");
  for (const ex of exercises) {
    const { id, ...data } = ex;
    await db.collection("exercises").doc(id).set(data);
    console.log(`   ✅ ${ex.name}`);
  }

  // Rutinas (globales - plantillas)
  console.log("\n📦 Importando rutinas plantilla...");
  for (const r of routines) {
    const { id, ...data } = r;
    await db.collection("routines_template").doc(id).set(data);
    console.log(`   ✅ ${r.name}`);
  }

  // Logros (globales)
  console.log("\n📦 Importando logros...");
  for (const a of achievements) {
    const { id, ...data } = a;
    await db.collection("achievements").doc(id).set(data);
    console.log(`   ✅ ${a.name}`);
  }

  console.log("\n✅ Importación completada!\n");
  console.log("📌 Próximo paso: sube tus videos .mp4 a Firebase Storage");
  console.log("   en la carpeta: videos/ejercicios/");
  console.log("   Ejemplo: videos/ejercicios/e1_press_mancuerna.mp4");

  process.exit(0);
}

importData().catch((err) => {
  console.error("❌ Error:", err);
  process.exit(1);
});
