import { activities } from "../data/mockData";
import type { Attempt, Reward, Student } from "../types";

export function average(values: number[]) {
  if (!values.length) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function bestAttempt(attempts: Attempt[], activityId: string, studentId: string) {
  return attempts
    .filter((attempt) => attempt.activityId === activityId && attempt.studentId === studentId)
    .sort((a, b) => b.accuracy - a.accuracy || a.timeSeconds - b.timeSeconds)[0];
}

export function calculateProgress(student: Student, attempts: Attempt[]) {
  const studentAttempts = attempts.filter((attempt) => attempt.studentId === student.id);
  const completedCount = new Set(
    studentAttempts.filter((attempt) => attempt.completed).map((attempt) => attempt.activityId),
  ).size;
  const avgAccuracy = average(studentAttempts.map((attempt) => attempt.accuracy));
  const strongSkills = new Set(
    studentAttempts.filter((attempt) => attempt.accuracy >= 85).map((attempt) => attempt.skill),
  ).size;
  const personalImprovement = Math.min(20, Math.max(0, student.points / 40));

  const completionScore = (completedCount / activities.length) * 35;
  const accuracyScore = avgAccuracy * 0.25;
  const skillScore = Math.min(20, strongSkills * 7);

  return Math.min(100, Math.round(completionScore + accuracyScore + skillScore + personalImprovement));
}

export function calculatePoints(accuracy: number, timeSeconds: number, errors: number) {
  const accuracyPoints = Math.round(accuracy * 0.65);
  const timeBonus = timeSeconds <= 80 ? 20 : timeSeconds <= 130 ? 12 : 6;
  const calmCorrectionBonus = errors <= 2 ? 10 : errors <= 5 ? 5 : 0;
  return Math.max(10, accuracyPoints + timeBonus + calmCorrectionBonus);
}

export function improvementLabel(previous: Attempt | undefined, current: Attempt) {
  if (!previous) return "Primer intento guardado. Ya tenes una base para mejorar.";
  if (current.accuracy > previous.accuracy) {
    return `Mejoraste tu precision en ${current.accuracy - previous.accuracy} puntos.`;
  }
  if (current.timeSeconds < previous.timeSeconds) {
    return `Mejoraste tu tiempo en ${previous.timeSeconds - current.timeSeconds} segundos.`;
  }
  return "Seguiste practicando. Repetir tambien ayuda a escribir con mas confianza.";
}

export function getRewardUnlock(
  student: Student,
  attempt: Attempt,
  allRewards: Reward[],
): Reward | undefined {
  const alreadyUnlocked = new Set([...student.unlockedBadges, ...student.unlockedTools]);
  const completedActivity = attempt.completed ? attempt.activityId : "";
  const unlockMap: Record<string, boolean> = {
    "badge-keys": completedActivity === "letter-a1",
    "badge-words": completedActivity === "word-a1",
    "badge-space": completedActivity === "space-a1",
    "badge-errors": completedActivity === "backspace-a1" && Boolean(attempt.usedBackspace),
    "tool-keyboard-map": student.points + attempt.pointsEarned >= 100,
    "tool-eraser": completedActivity === "backspace-a1" && Boolean(attempt.usedBackspace),
    "tool-golden-key": attempt.accuracy >= 90,
    "challenge-key": completedActivity === "letter-a1",
    "challenge-correction": completedActivity === "backspace-a1" && Boolean(attempt.usedBackspace),
  };

  return allRewards.find((reward) => unlockMap[reward.id] && !alreadyUnlocked.has(reward.id));
}

export function frequentErrors(attempts: Attempt[]) {
  const totalErrors = attempts.reduce((sum, attempt) => sum + attempt.errors, 0);
  if (totalErrors >= 7) return "Ubicacion de letras y correcciones";
  if (attempts.some((attempt) => attempt.activityId === "space-a1" && attempt.errors > 2)) {
    return "Uso de espacio";
  }
  if (attempts.some((attempt) => attempt.activityId === "backspace-a1" && !attempt.usedBackspace)) {
    return "Uso de backspace";
  }
  return "Errores leves";
}

export function reinforcementSkill(student: Student, attempts: Attempt[]) {
  const studentAttempts = attempts.filter((attempt) => attempt.studentId === student.id);
  const lowAccuracy = studentAttempts.find((attempt) => attempt.accuracy < 75);
  if (lowAccuracy) return lowAccuracy.skill;
  if (!student.completedActivities.includes("space-a1")) return "Practicar uso de espacio";
  if (!student.completedActivities.includes("backspace-a1")) return "Practicar correccion";
  return "Puede avanzar al siguiente nivel";
}
