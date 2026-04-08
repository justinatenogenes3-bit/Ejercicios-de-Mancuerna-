// screens/onboarding/DatosScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { C, useApp } from "../../context/AppContext";
import { PrimaryButton } from "../../components/UI";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { useNotification } from "../../context/NotificationContext";

type Nav = NativeStackNavigationProp<RootStackParamList, "Datos">;

type BodyType = "ectomorfo" | "mesomorfo" | "endomorfo";
type Goal =
  | "perder_peso"
  | "ganar_musculo"
  | "mantener"
  | "mejorar_resistencia";

const BODY_TYPES: {
  key: BodyType;
  label: string;
  desc: string;
  icon: any;
}[] = [
  {
    key: "ectomorfo",
    label: "Ectomorfo",
    icon: "resize-outline",
    desc: "Delgado, metabolismo rápido, dificultad para ganar masa",
  },
  {
    key: "mesomorfo",
    label: "Mesomorfo",
    icon: "fitness-outline",
    desc: "Atlético, gana y pierde peso con facilidad",
  },
  {
    key: "endomorfo",
    label: "Endomorfo",
    icon: "body-outline",
    desc: "Complexión robusta, tendencia a acumular grasa",
  },
];

const GOALS: { key: Goal; label: string; icon: any }[] = [
  { key: "perder_peso", label: "Perder peso", icon: "trending-down-outline" },
  { key: "ganar_musculo", label: "Ganar músculo", icon: "barbell-outline" },
  { key: "mantener", label: "Mantenerme", icon: "radio-button-on-outline" },
  {
    key: "mejorar_resistencia",
    label: "Más resistencia",
    icon: "walk-outline",
  },
];

function calcIMC(weightKg: number, heightCm: number) {
  if (!weightKg || !heightCm) return null;
  const imc = weightKg / Math.pow(heightCm / 100, 2);
  return imc.toFixed(1);
}

function imcCategory(imc: number): { label: string; color: string } {
  if (imc < 18.5) return { label: "Bajo peso", color: "#60a5fa" };
  if (imc < 25) return { label: "Normal", color: "#22c55e" };
  if (imc < 30) return { label: "Sobrepeso", color: C.acc };
  return { label: "Obesidad", color: "#ef4444" };
}

export default function DatosScreen() {
  const nav = useNavigation<Nav>();
  const { updateUser } = useApp();
  const { showSuccess, showError } = useNotification();

  const [step, setStep] = useState(1);

  const [weightKg, setWeightKg] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [age, setAge] = useState("");
  const [targetWeight, setTargetWeight] = useState("");
  const [targetHeight, setTargetHeight] = useState("");

  const [goal, setGoal] = useState<Goal | null>(null);
  const [bodyType, setBodyType] = useState<BodyType | null>(null);

  const [loading, setLoading] = useState(false);

  const weight = parseFloat(weightKg);
  const height = parseFloat(heightCm);
  const imcVal = weight && height ? parseFloat(calcIMC(weight, height)!) : null;
  const imcCat = imcVal ? imcCategory(imcVal) : null;

  const handleFinish = async () => {
    if (!weightKg || !heightCm || !age) {
      showError("Completa peso, estatura y edad para continuar.");
      return;
    }
    if (!goal) {
      showError("Selecciona tu objetivo de entrenamiento.");
      return;
    }
    if (!bodyType) {
      showError("Selecciona tu tipo de cuerpo.");
      return;
    }

    try {
      setLoading(true);
      await updateUser({
        weightKg: parseFloat(weightKg),
        heightCm: parseFloat(heightCm),
        age: parseInt(age),
        targetWeight: targetWeight ? parseFloat(targetWeight) : undefined,
        targetHeight: targetHeight ? parseFloat(targetHeight) : undefined,
        goal,
        bodyType,
        datosCompleted: true,
      } as any);
      showSuccess("¡Perfil completado! Comencemos tu camino.");
      nav.replace("MainTabs" as any);
    } catch {
      showError("No se pudo guardar tu información. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Progress dots */}
          <View style={styles.dots}>
            {[1, 2, 3].map((s) => (
              <View
                key={s}
                style={[styles.dot, step >= s && styles.dotActive]}
              />
            ))}
          </View>

          {/* ── STEP 1: Datos físicos ── */}
          {step === 1 && (
            <>
              <Text style={styles.eyebrow}>PASO 1 DE 3</Text>
              <Text style={styles.title}>
                TUS{"\n"}
                <Text style={styles.titleAcc}>DATOS</Text>
              </Text>
              <Text style={styles.subtitle}>
                Esto nos ayuda a personalizar tu entrenamiento
              </Text>

              <View style={styles.card}>
                <View style={styles.row2}>
                  <View style={[styles.field, { flex: 1 }]}>
                    <Text style={styles.label}>PESO ACTUAL (kg)</Text>
                    <View style={styles.inputRow}>
                      <Ionicons
                        name="barbell-outline"
                        size={16}
                        color={C.acc}
                        style={styles.inputIcon}
                      />
                      <TextInput
                        style={styles.input}
                        value={weightKg}
                        onChangeText={setWeightKg}
                        placeholder="70"
                        placeholderTextColor={C.muted}
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                  <View style={[styles.field, { flex: 1 }]}>
                    <Text style={styles.label}>ESTATURA (cm)</Text>
                    <View style={styles.inputRow}>
                      <Ionicons
                        name="resize-outline"
                        size={16}
                        color={C.acc}
                        style={styles.inputIcon}
                      />
                      <TextInput
                        style={styles.input}
                        value={heightCm}
                        onChangeText={setHeightCm}
                        placeholder="175"
                        placeholderTextColor={C.muted}
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>EDAD</Text>
                  <View style={styles.inputRow}>
                    <Ionicons
                      name="calendar-outline"
                      size={16}
                      color={C.acc}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={styles.input}
                      value={age}
                      onChangeText={setAge}
                      placeholder="25"
                      placeholderTextColor={C.muted}
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                {imcVal && imcCat && (
                  <View
                    style={[
                      styles.imcCard,
                      { borderColor: imcCat.color + "60" },
                    ]}
                  >
                    <Text style={styles.imcLabel}>TU IMC</Text>
                    <Text style={[styles.imcNum, { color: imcCat.color }]}>
                      {imcVal}
                    </Text>
                    <Text style={[styles.imcCat, { color: imcCat.color }]}>
                      {imcCat.label}
                    </Text>
                  </View>
                )}

                <View style={styles.divider}>
                  <View style={styles.divLine} />
                  <Text style={styles.divText}>
                    objetivos físicos (opcional)
                  </Text>
                  <View style={styles.divLine} />
                </View>

                <View style={styles.row2}>
                  <View style={[styles.field, { flex: 1 }]}>
                    <Text style={styles.label}>PESO META (kg)</Text>
                    <View style={styles.inputRow}>
                      <Ionicons
                        name="trending-down-outline"
                        size={16}
                        color={C.acc3}
                        style={styles.inputIcon}
                      />
                      <TextInput
                        style={styles.input}
                        value={targetWeight}
                        onChangeText={setTargetWeight}
                        placeholder="65"
                        placeholderTextColor={C.muted}
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                  <View style={[styles.field, { flex: 1 }]}>
                    <Text style={styles.label}>ALTURA META (cm)</Text>
                    <View style={styles.inputRow}>
                      <Ionicons
                        name="arrow-up-outline"
                        size={16}
                        color={C.acc3}
                        style={styles.inputIcon}
                      />
                      <TextInput
                        style={styles.input}
                        value={targetHeight}
                        onChangeText={setTargetHeight}
                        placeholder="180"
                        placeholderTextColor={C.muted}
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                </View>
              </View>

              <PrimaryButton
                label="Continuar →"
                onPress={() => {
                  if (!weightKg || !heightCm || !age) {
                    showError("Completa peso, estatura y edad.");
                    return;
                  }
                  setStep(2);
                }}
              />
            </>
          )}

          {/* ── STEP 2: Objetivo ── */}
          {step === 2 && (
            <>
              <Text style={styles.eyebrow}>PASO 2 DE 3</Text>
              <Text style={styles.title}>
                TU{"\n"}
                <Text style={styles.titleAcc}>OBJETIVO</Text>
              </Text>
              <Text style={styles.subtitle}>
                ¿Qué quieres lograr con RepForce?
              </Text>

              <View style={styles.goalGrid}>
                {GOALS.map((g) => (
                  <TouchableOpacity
                    key={g.key}
                    style={[
                      styles.goalCard,
                      goal === g.key && styles.goalCardActive,
                    ]}
                    onPress={() => setGoal(g.key)}
                    activeOpacity={0.8}
                  >
                    <View
                      style={[
                        styles.goalIconWrap,
                        goal === g.key && styles.goalIconWrapActive,
                      ]}
                    >
                      <Ionicons
                        name={g.icon}
                        size={26}
                        color={goal === g.key ? C.bg : C.muted}
                      />
                    </View>
                    <Text
                      style={[
                        styles.goalLabel,
                        goal === g.key && styles.goalLabelActive,
                      ]}
                    >
                      {g.label}
                    </Text>
                    {goal === g.key && (
                      <View style={styles.checkBadge}>
                        <Ionicons name="checkmark" size={10} color={C.bg} />
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.navRow}>
                <PrimaryButton
                  label="← Atrás"
                  variant="ghost"
                  onPress={() => setStep(1)}
                  style={{ flex: 1 }}
                />
                <View style={{ width: 12 }} />
                <PrimaryButton
                  label="Continuar →"
                  onPress={() => {
                    if (!goal) {
                      showError("Selecciona tu objetivo.");
                      return;
                    }
                    setStep(3);
                  }}
                  style={{ flex: 2 }}
                />
              </View>
            </>
          )}

          {/* ── STEP 3: Tipo de cuerpo ── */}
          {step === 3 && (
            <>
              <Text style={styles.eyebrow}>PASO 3 DE 3</Text>
              <Text style={styles.title}>
                TIPO DE{"\n"}
                <Text style={styles.titleAcc}>CUERPO</Text>
              </Text>
              <Text style={styles.subtitle}>¿Con cuál te identificas más?</Text>

              <View style={styles.bodyList}>
                {BODY_TYPES.map((bt) => (
                  <TouchableOpacity
                    key={bt.key}
                    style={[
                      styles.bodyCard,
                      bodyType === bt.key && styles.bodyCardActive,
                    ]}
                    onPress={() => setBodyType(bt.key)}
                    activeOpacity={0.8}
                  >
                    <View
                      style={[
                        styles.bodyIconWrap,
                        bodyType === bt.key && styles.bodyIconWrapActive,
                      ]}
                    >
                      <Ionicons
                        name={bt.icon}
                        size={22}
                        color={bodyType === bt.key ? C.bg : C.muted}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.bodyLabel,
                          bodyType === bt.key && styles.bodyLabelActive,
                        ]}
                      >
                        {bt.label}
                      </Text>
                      <Text style={styles.bodyDesc}>{bt.desc}</Text>
                    </View>
                    <View
                      style={[
                        styles.radioCircle,
                        bodyType === bt.key && styles.radioCircleActive,
                      ]}
                    >
                      {bodyType === bt.key && <View style={styles.radioDot} />}
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.navRow}>
                <PrimaryButton
                  label="← Atrás"
                  variant="ghost"
                  onPress={() => setStep(2)}
                  style={{ flex: 1 }}
                />
                <View style={{ width: 12 }} />
                <PrimaryButton
                  label="¡Empezar!"
                  loading={loading}
                  onPress={handleFinish}
                  style={{ flex: 2 }}
                />
              </View>
            </>
          )}

          <View style={{ height: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { flexGrow: 1, padding: 24 },

  dots: { flexDirection: "row", gap: 8, marginBottom: 20 },
  dot: { width: 28, height: 4, borderRadius: 2, backgroundColor: C.s3 },
  dotActive: { backgroundColor: C.acc },

  eyebrow: {
    fontSize: 12,
    color: C.muted,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 6,
  },
  title: {
    fontSize: 40,
    fontWeight: "900",
    color: C.text,
    lineHeight: 42,
    marginBottom: 6,
  },
  titleAcc: { color: C.acc },
  subtitle: { fontSize: 13, color: C.muted, marginBottom: 24 },

  card: {
    backgroundColor: C.s1,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 20,
  },

  row2: { flexDirection: "row", gap: 12 },
  field: { marginBottom: 16 },
  label: {
    color: C.muted,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.s2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  inputIcon: { paddingHorizontal: 12 },
  input: { flex: 1, color: C.text, paddingVertical: 12, fontSize: 15 },

  imcCard: {
    backgroundColor: C.s2,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    borderWidth: 1.5,
    marginBottom: 16,
  },
  imcLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: C.muted,
    marginBottom: 4,
  },
  imcNum: { fontSize: 36, fontWeight: "900", lineHeight: 38 },
  imcCat: { fontSize: 13, fontWeight: "600", marginTop: 2 },

  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  divLine: { flex: 1, height: 1, backgroundColor: C.border },
  divText: { color: C.muted, fontSize: 10, letterSpacing: 0.5 },

  // Goals
  goalGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  goalCard: {
    width: "47%",
    backgroundColor: C.s2,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: 16,
    alignItems: "center",
    position: "relative",
  },
  goalCardActive: { borderColor: C.acc, backgroundColor: "#e8ff4710" },
  goalIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: C.s3,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  goalIconWrapActive: { backgroundColor: C.acc },
  goalLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: C.muted,
    textAlign: "center",
  },
  goalLabelActive: { color: C.acc },
  checkBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: C.acc,
    alignItems: "center",
    justifyContent: "center",
  },

  // Body types
  bodyList: { gap: 12, marginBottom: 24 },
  bodyCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: C.s2,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: 16,
  },
  bodyCardActive: { borderColor: C.acc, backgroundColor: "#e8ff4710" },
  bodyIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: C.s3,
    alignItems: "center",
    justifyContent: "center",
  },
  bodyIconWrapActive: { backgroundColor: C.acc },
  bodyLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: C.muted,
    marginBottom: 3,
  },
  bodyLabelActive: { color: C.acc },
  bodyDesc: { fontSize: 12, color: C.muted, lineHeight: 16 },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },
  radioCircleActive: { borderColor: C.acc },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.acc },

  navRow: { flexDirection: "row", alignItems: "center" },
});
