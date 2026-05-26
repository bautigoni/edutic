import { Outlet } from "react-router-dom";
import { Sidebar } from "../components/Sidebar";

export function TeacherShell() {
  return (
    <div className="teacher-shell">
      <Sidebar />
      <div className="teacher-content">
        <Outlet />
      </div>
    </div>
  );
}
