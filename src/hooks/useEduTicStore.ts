import { useCallback, useEffect, useMemo, useState } from "react";
import {
  accessCodes as seedAccessCodes,
  activities as seedActivities,
  assignments as seedAssignments,
  attempts as seedAttempts,
  classes as seedClasses,
  levels as seedLevels,
  loginConfig as seedLoginConfig,
  rewards as seedRewards,
  settings as seedSettings,
  sites as seedSites,
  students as seedStudents,
  teachers as seedTeachers,
  templates as seedTemplates,
  users as seedUsers,
  worlds as seedWorlds,
} from "../data/mockData";
import type {
  AccessCode,
  Activity,
  Attempt,
  AuthSession,
  ClassGroup,
  Level,
  LoginConfig,
  Reward,
  Settings,
  Site,
  Student,
  Teacher,
  TeacherAssignment,
  TeacherTemplate,
  UserAccount,
  World,
} from "../types";

const KEYS = {
  version: "edutic.version",
  auth: "edutic.auth",
  sites: "edutic.sites",
  classes: "edutic.classes",
  users: "edutic.users",
  accessCodes: "edutic.accessCodes",
  students: "edutic.students",
  teachers: "edutic.teachers",
  worlds: "edutic.worlds",
  levels: "edutic.levels",
  activities: "edutic.activities",
  attempts: "edutic.attempts",
  rewards: "edutic.rewards",
  templates: "edutic.templates",
  assignments: "edutic.assignments",
  settings: "edutic.settings",
  loginConfig: "edutic.loginConfig",
} as const;

const STORAGE_VERSION = "edutic-rebuild-2026-05-23-v2";

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  if (key !== KEYS.auth && window.localStorage.getItem(KEYS.version) !== STORAGE_VERSION) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export interface EduTicStore {
  auth: AuthSession | null;
  setAuth: (auth: AuthSession | null) => void;

  sites: Site[];
  setSites: React.Dispatch<React.SetStateAction<Site[]>>;

  classes: ClassGroup[];
  setClasses: React.Dispatch<React.SetStateAction<ClassGroup[]>>;

  users: UserAccount[];
  setUsers: React.Dispatch<React.SetStateAction<UserAccount[]>>;

  accessCodes: AccessCode[];
  setAccessCodes: React.Dispatch<React.SetStateAction<AccessCode[]>>;

  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  activeStudent: Student | undefined;

  teachers: Teacher[];
  setTeachers: React.Dispatch<React.SetStateAction<Teacher[]>>;

  worlds: World[];
  levels: Level[];
  activities: Activity[];

  attempts: Attempt[];
  setAttempts: React.Dispatch<React.SetStateAction<Attempt[]>>;

  rewards: Reward[];
  setRewards: React.Dispatch<React.SetStateAction<Reward[]>>;

  templates: TeacherTemplate[];
  setTemplates: React.Dispatch<React.SetStateAction<TeacherTemplate[]>>;

  assignments: TeacherAssignment[];
  setAssignments: React.Dispatch<React.SetStateAction<TeacherAssignment[]>>;

  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;

  loginConfig: LoginConfig;
  setLoginConfig: React.Dispatch<React.SetStateAction<LoginConfig>>;

  clearLocal: () => void;
}

export function useEduTicStore(): EduTicStore {
  const [auth, setAuthState] = useState<AuthSession | null>(() => load<AuthSession | null>(KEYS.auth, null));
  const [sites, setSites] = useState<Site[]>(() => load(KEYS.sites, seedSites));
  const [classes, setClasses] = useState<ClassGroup[]>(() => load(KEYS.classes, seedClasses));
  const [users, setUsers] = useState<UserAccount[]>(() => load(KEYS.users, seedUsers));
  const [accessCodes, setAccessCodes] = useState<AccessCode[]>(() => load(KEYS.accessCodes, seedAccessCodes));
  const [students, setStudents] = useState<Student[]>(() => load(KEYS.students, seedStudents));
  const [teachers, setTeachers] = useState<Teacher[]>(() => load(KEYS.teachers, seedTeachers));
  const [attempts, setAttempts] = useState<Attempt[]>(() => load(KEYS.attempts, seedAttempts));
  const [rewards, setRewards] = useState<Reward[]>(() => load(KEYS.rewards, seedRewards));
  const [templates, setTemplates] = useState<TeacherTemplate[]>(() => load(KEYS.templates, seedTemplates));
  const [assignments, setAssignments] = useState<TeacherAssignment[]>(() =>
    load(KEYS.assignments, seedAssignments),
  );
  const [settings, setSettings] = useState<Settings>(() => load(KEYS.settings, seedSettings));
  const [loginConfig, setLoginConfig] = useState<LoginConfig>(() => load(KEYS.loginConfig, seedLoginConfig));

  const worlds = useMemo(() => {
    save(KEYS.worlds, seedWorlds);
    return seedWorlds;
  }, []);
  const levels = useMemo(() => {
    save(KEYS.levels, seedLevels);
    return seedLevels;
  }, []);
  const activities = useMemo(() => {
    save(KEYS.activities, seedActivities);
    return seedActivities;
  }, []);

  useEffect(() => save(KEYS.version, STORAGE_VERSION), []);
  useEffect(() => save(KEYS.sites, sites), [sites]);
  useEffect(() => save(KEYS.classes, classes), [classes]);
  useEffect(() => save(KEYS.users, users), [users]);
  useEffect(() => save(KEYS.accessCodes, accessCodes), [accessCodes]);
  useEffect(() => save(KEYS.students, students), [students]);
  useEffect(() => save(KEYS.teachers, teachers), [teachers]);
  useEffect(() => save(KEYS.attempts, attempts), [attempts]);
  useEffect(() => save(KEYS.rewards, rewards), [rewards]);
  useEffect(() => save(KEYS.templates, templates), [templates]);
  useEffect(() => save(KEYS.assignments, assignments), [assignments]);
  useEffect(() => save(KEYS.settings, settings), [settings]);
  useEffect(() => save(KEYS.loginConfig, loginConfig), [loginConfig]);

  const setAuth = useCallback((next: AuthSession | null) => {
    setAuthState(next);
    if (next) save(KEYS.auth, next);
    else window.localStorage.removeItem(KEYS.auth);
  }, []);

  const activeStudent = useMemo(() => {
    if (auth?.role === "student") return students.find((s) => s.id === auth.userId) ?? students[0];
    return students[0];
  }, [auth, students]);

  const clearLocal = useCallback(() => {
    Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
    save(KEYS.version, STORAGE_VERSION);
    setSites(seedSites);
    setClasses(seedClasses);
    setUsers(seedUsers);
    setAccessCodes(seedAccessCodes);
    setStudents(seedStudents);
    setTeachers(seedTeachers);
    setAttempts(seedAttempts);
    setRewards(seedRewards);
    setTemplates(seedTemplates);
    setAssignments(seedAssignments);
    setSettings(seedSettings);
    setLoginConfig(seedLoginConfig);
    setAuthState(null);
  }, []);

  return {
    auth,
    setAuth,
    sites,
    setSites,
    classes,
    setClasses,
    users,
    setUsers,
    accessCodes,
    setAccessCodes,
    students,
    setStudents,
    activeStudent,
    teachers,
    setTeachers,
    worlds,
    levels,
    activities,
    attempts,
    setAttempts,
    rewards,
    setRewards,
    templates,
    setTemplates,
    assignments,
    setAssignments,
    settings,
    setSettings,
    loginConfig,
    setLoginConfig,
    clearLocal,
  };
}
