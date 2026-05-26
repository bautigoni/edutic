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
  const completedCount = new Set(student.completedActivities).size;
  const avgAccuracy = average(studentAttempts.map((attempt) => attempt.accuracy));
  const strongSkills = new Set(
    studentAttempts.filter((attempt) => attempt.accuracy >= 85).map((attempt) => attempt.skill),
  ).size;
  const improvedAttempts = studentAttempts.filter((attempt) => {
    const previous = studentAttempts
      .filter((item) => item.activityId === attempt.activityId && item.id !== attempt.id)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];
    return previous ? attempt.accuracy > previous.accuracy || attempt.timeSeconds < previous.timeSeconds : false;
  }).length;

  const completionScore = (completedCount / activities.length) * 35;
  const accuracyScore = avgAccuracy * 0.25;
  const levelScore = (Math.min(6, student.currentLevel) / 6) * 20;
  const skillScore = Math.min(15, strongSkills * 4);
  const improvementScore = Math.min(5, improvedAttempts * 2.5);

  return Math.min(100, Math.round(completionScore + accuracyScore + levelScore + skillScore + improvementScore));
}

export function calculatePoints(
  accuracy: number,
  timeSeconds: number,
  errors: number,
  previousTime?: number,
  completedLevel?: boolean,
  unlockedReward?: boolean,
) {
  let points = 50;
  if (accuracy > 80) points += 25;
  if (accuracy > 90) points += 50;
  if (previousTime !== undefined && timeSeconds < previousTime) points += 20;
  if (completedLevel) points += 100;
  if (unlockedReward) points += 150;
  return Math.max(50, points - Math.min(20, errors * 2));
}

export function improvementLabel(previous: Attempt | undefined, current: Attempt) {
  if (!previous) return "Primer intento guardado. Ya tenés una base para mejorar.";
  if (current.accuracy > previous.accuracy) {
    return `Mejoraste tu precisión en ${current.accuracy - previous.accuracy} puntos.`;
  }
  if (current.timeSeconds < previous.timeSeconds) {
    return `Mejoraste tu tiempo en ${previous.timeSeconds - current.timeSeconds} segundos.`;
  }
  return "Seguiste practicando. Repetir también ayuda a escribir con más confianza.";
}

export function getRewardUnlock(student: Student, attempt: Attempt, allRewards: Reward[]): Reward | undefined {
  const alreadyUnlocked = new Set([...student.unlockedBadges, ...student.unlockedTools]);
  const completedActivity = attempt.completed ? attempt.activityId : "";
  const unlockMap: Record<string, boolean> = {
    "badge-keys": completedActivity.startsWith("letter-"),
    "badge-words": completedActivity === "word-a1",
    "badge-space": completedActivity === "space-a1",
    "badge-errors": completedActivity === "backspace-a1" && Boolean(attempt.usedBackspace),
    "badge-digital": student.completedActivities.length >= 3 && attempt.completed,
    "tool-keyboard-map": completedActivity === "letter-a1",
    "tool-eraser": completedActivity === "backspace-a1" && Boolean(attempt.usedBackspace),
    "tool-golden-key": attempt.accuracy >= 90,
    "tool-magnifier": attempt.accuracy >= 85,
    "tool-bag": student.completedActivities.length >= 5,
    "tool-shield": completedActivity === "backspace-a1",
  };

  return allRewards.find((reward) => unlockMap[reward.id] && !alreadyUnlocked.has(reward.id));
}

export function frequentErrors(attempts: Attempt[]) {
  const totalErrors = attempts.reduce((sum, attempt) => sum + attempt.errors, 0);
  if (totalErrors >= 7) return "Ubicación de letras y correcciones";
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
  if (!student.completedActivities.includes("letter-a1")) return "Reforzar ubicación de letras";
  if (!student.completedActivities.includes("space-a1")) return "Practicar uso de espacio";
  if (!student.completedActivities.includes("backspace-a1")) return "Practicar corrección";
  return "Puede avanzar al siguiente nivel";
}
