export type ActivityType =
  | "letter-finder"
  | "word-writing"
  | "space-practice"
  | "backspace-correction";

export type RewardType = "badge" | "tool" | "mini-challenge";

export type ActivityStatus = "bloqueado" | "disponible" | "completado";

export type Difficulty = "inicial" | "media" | "avanzada";

export type Role = "general-admin" | "site-admin" | "teacher" | "student";

export type KeyboardMode = "assisted" | "independent";

export interface AuthSession {
  role: Role;
  userId: string;
  name: string;
  siteId?: string;
  classId?: string;
  isDemo?: boolean;
}

export interface Site {
  id: string;
  name: string;
  city?: string;
  code: string;
  active: boolean;
  createdAt: string;
}

export interface AccessCode {
  id: string;
  code: string;
  role: Role;
  siteId?: string;
  used: boolean;
  active: boolean;
  createdAt: string;
  note?: string;
}

export interface ClassGroup {
  id: string;
  name: string;
  grade: string;
  siteId: string;
  teacherIds: string[];
  studentIds: string[];
}

export interface UserAccount {
  id: string;
  role: Role;
  name: string;
  username: string;
  password: string;
  siteId?: string;
  classId?: string;
  active: boolean;
  createdAt: string;
}

export interface Student {
  id: string;
  name: string;
  grade: string;
  siteId?: string;
  classId?: string;
  avatar?: string;
  currentLevel: number;
  points: number;
  progress: number;
  lastLogin: string;
  unlockedBadges: string[];
  unlockedTools: string[];
  completedActivities: string[];
}

export interface Teacher {
  id: string;
  name: string;
  course: string;
  siteId?: string;
  classIds?: string[];
}

export interface Activity {
  id: string;
  title: string;
  type: ActivityType;
  level: number;
  worldId: string;
  skill: string;
  prompt: string;
  content: string[];
  expectedAnswer: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  keyboardMode?: KeyboardMode;
}

export interface World {
  id: string;
  name: string;
  description: string;
  reward: string;
  levels: string[];
  islandAsset?: string;
  themeColor?: string;
}

export interface Level {
  id: number;
  worldId: string;
  name: string;
  skill: string;
  activityId: string;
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
  asset?: string;
}

export interface TeacherTemplate {
  id: string;
  title: string;
  type: ActivityType;
  editableContent: string[];
  assignedTo: "curso" | "practica libre";
}

export interface TeacherAssignment {
  id: string;
  target: "curso" | string;
  studentId?: string;
  classId?: string;
  activityId: string;
  difficulty: Difficulty;
  date: string;
  note?: string;
  keyboardMode?: KeyboardMode;
}

export interface Settings {
  courseName: string;
  grade: string;
  sounds: boolean;
  voice: boolean;
  largeText: boolean;
  highContrast: boolean;
}

export interface LoginConfig {
  title: string;
  subtitle: string;
  welcomeMessage: string;
  showDemo: boolean;
  showRegister: boolean;
  defaultRole: Role;
  brandTagline: string;
}

export interface ActivityResult {
  activity: Activity;
  attempt: Attempt;
  improvementLabel: string;
  unlockedReward?: Reward;
}
