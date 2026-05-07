export type ActivityType =
  | "letter-finder"
  | "word-writing"
  | "space-practice"
  | "backspace-correction";

export type RewardType = "badge" | "tool" | "mini-challenge";

export type ActivityStatus = "bloqueado" | "disponible" | "completado";

export interface Student {
  id: string;
  name: string;
  grade: string;
  currentLevel: number;
  points: number;
  progress: number;
  lastLogin: string;
  unlockedBadges: string[];
  unlockedTools: string[];
  completedActivities: string[];
}

export interface Activity {
  id: string;
  title: string;
  type: ActivityType;
  level: number;
  skill: string;
  prompt: string;
  content: string[];
  expectedAnswer: string;
  difficulty: "inicial" | "media";
  estimatedMinutes: number;
}

export interface Attempt {
  id: string;
  studentId: string;
  activityId: string;
  date: string;
  accuracy: number;
  timeSeconds: number;
  errors: number;
  pointsEarned: number;
  completed: boolean;
  skill: string;
  usedBackspace?: boolean;
}

export interface Reward {
  id: string;
  name: string;
  type: RewardType;
  description: string;
  unlockCondition: string;
  unlocked: boolean;
}

export interface TeacherTemplate {
  id: string;
  title: string;
  type: ActivityType;
  editableContent: string[];
  assignedTo: "curso" | "practica libre";
}

export interface Level {
  id: number;
  name: string;
  skill: string;
  activityId: string;
}

export interface ActivityResult {
  activity: Activity;
  attempt: Attempt;
  improvementLabel: string;
  unlockedReward?: Reward;
}
