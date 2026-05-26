import type { AuthSession, Role, UserAccount } from "../types";

export const ROLE_LABEL: Record<Role, string> = {
  "general-admin": "Admin general",
  "site-admin": "Admin de sede",
  teacher: "Profesor",
  student: "Alumno",
};

export const ROLE_HOME: Record<Role, string> = {
  "general-admin": "/admin-general",
  "site-admin": "/admin-sede",
  teacher: "/teacher/dashboard",
  student: "/worlds",
};

export function authenticate(
  users: UserAccount[],
  role: Role,
  username: string,
  password: string,
): UserAccount | null {
  const candidate = users.find(
    (u) =>
      u.role === role &&
      u.active &&
      u.username.trim().toLowerCase() === username.trim().toLowerCase() &&
      u.password === password,
  );
  return candidate ?? null;
}

export function sessionFromUser(user: UserAccount, isDemo = false): AuthSession {
  return {
    role: user.role,
    userId: user.id,
    name: user.name,
    siteId: user.siteId,
    classId: user.classId,
    isDemo,
  };
}

export function demoSession(role: Role, users: UserAccount[]): AuthSession | null {
  const sample = users.find((u) => u.role === role && u.active);
  if (!sample) return null;
  return sessionFromUser(sample, true);
}
