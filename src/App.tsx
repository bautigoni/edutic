import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { StoreContext } from "./context/StoreContext";
import { useEduTicStore } from "./hooks/useEduTicStore";
import { LoginScreen } from "./screens/LoginScreen";
import { MissionsScreen } from "./screens/student/MissionsScreen";
import { WorldScreen } from "./screens/student/WorldScreen";
import { ActivityScreen } from "./screens/student/ActivityScreen";
import { ResultScreen } from "./screens/student/ResultScreen";
import { RewardsScreen } from "./screens/student/RewardsScreen";
import { ProfileScreen } from "./screens/student/ProfileScreen";
import { HomeWorldsPage } from "./screens/student/HomeWorldsPage";
import { WorldIslandPage } from "./screens/student/WorldIslandPage";
import { TeacherDashboard } from "./screens/teacher/TeacherDashboard";
import { TeacherStudentDetail } from "./screens/teacher/TeacherStudentDetail";
import { TeacherAssign } from "./screens/teacher/TeacherAssign";
import { TeacherTemplates } from "./screens/teacher/TeacherTemplates";
import { TeacherReports } from "./screens/teacher/TeacherReports";
import { TeacherSettings } from "./screens/teacher/TeacherSettings";
import { GeneralAdminDashboard } from "./screens/admin/GeneralAdminDashboard";
import { GeneralAdminCodes } from "./screens/admin/GeneralAdminCodes";
import { SiteAdminDashboard } from "./screens/admin/SiteAdminDashboard";
import { SiteAdminStudents } from "./screens/admin/SiteAdminStudents";
import { SiteAdminTeachers } from "./screens/admin/SiteAdminTeachers";
import { SiteAdminClasses } from "./screens/admin/SiteAdminClasses";
import { SiteAdminLoginConfig } from "./screens/admin/SiteAdminLoginConfig";
import { StudentShell } from "./shells/StudentShell";
import { TeacherShell } from "./shells/TeacherShell";
import { AdminShell } from "./shells/AdminShell";
import type { Role } from "./types";
import { ROLE_HOME } from "./utils/auth";

function RequireRole({
  roles,
  authRole,
  children,
}: {
  roles: Role[];
  authRole: Role | null | undefined;
  children: React.ReactNode;
}) {
  if (!authRole) return <Navigate to="/login" replace />;
  if (!roles.includes(authRole)) {
    return <Navigate to={ROLE_HOME[authRole]} replace />;
  }
  return <>{children}</>;
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);
  return null;
}

export default function App() {
  const store = useEduTicStore();
  const authRole = (store.auth?.role ?? null) as Role | null;

  useEffect(() => {
    document.documentElement.classList.toggle("large-text", store.settings.largeText);
    document.documentElement.classList.toggle("high-contrast", store.settings.highContrast);
  }, [store.settings.largeText, store.settings.highContrast]);

  return (
    <StoreContext.Provider value={store}>
      <div className="app">
        <ScrollTop />
        <Routes>
          <Route path="/" element={<Navigate to={authRole ? ROLE_HOME[authRole] : "/login"} replace />} />
          <Route path="/login" element={<LoginScreen />} />

          <Route
            element={
              <RequireRole roles={["student"]} authRole={authRole}>
                <StudentShell />
              </RequireRole>
            }
          >
            <Route path="/student/missions" element={<MissionsScreen />} />
            <Route path="/worlds" element={<HomeWorldsPage />} />
            <Route path="/worlds/:islandSlug" element={<WorldIslandPage />} />
            <Route path="/student/worlds/:worldId" element={<WorldScreen />} />
            <Route path="/student/activity/:activityId" element={<ActivityScreen />} />
            <Route path="/student/result/:attemptId" element={<ResultScreen />} />
            <Route path="/student/rewards" element={<RewardsScreen />} />
            <Route path="/student/profile" element={<ProfileScreen />} />
          </Route>

          <Route
            element={
              <RequireRole roles={["teacher"]} authRole={authRole}>
                <TeacherShell />
              </RequireRole>
            }
          >
            <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
            <Route path="/teacher/students/:studentId" element={<TeacherStudentDetail />} />
            <Route path="/teacher/assign" element={<TeacherAssign />} />
            <Route path="/teacher/templates" element={<TeacherTemplates />} />
            <Route path="/teacher/reports" element={<TeacherReports />} />
            <Route path="/teacher/settings" element={<TeacherSettings />} />
          </Route>

          <Route
            element={
              <RequireRole roles={["general-admin"]} authRole={authRole}>
                <AdminShell variant="general" />
              </RequireRole>
            }
          >
            <Route path="/admin-general" element={<GeneralAdminDashboard />} />
            <Route path="/admin-general/codes" element={<GeneralAdminCodes />} />
          </Route>

          <Route
            element={
              <RequireRole roles={["site-admin"]} authRole={authRole}>
                <AdminShell variant="site" />
              </RequireRole>
            }
          >
            <Route path="/admin-sede" element={<SiteAdminDashboard />} />
            <Route path="/admin-sede/alumnos" element={<SiteAdminStudents />} />
            <Route path="/admin-sede/docentes" element={<SiteAdminTeachers />} />
            <Route path="/admin-sede/clases" element={<SiteAdminClasses />} />
            <Route path="/admin-sede/login-config" element={<SiteAdminLoginConfig />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </StoreContext.Provider>
  );
}
